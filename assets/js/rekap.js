/* JagatExam U5 — Rekap & Raport. ES5, tanpa template literal. */
var RK={all:false,tab:'rekap',kelas:'',periode:'',dari:'',sampai:'',mapel:'',jenis:'',mode:'best',kkm:75,
students:[],pakets:[],mapels:[],hasil:[],key:'',kolom:[],nilai:{},catatan:{},reads:0,dirty:false,sel:{},siswa:'',loaded:false};
function rkKey(){var s=(RK.kelas+'__'+RK.periode).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return s||'default'}
function rkNum(v){if(v===null||v===undefined||v==='')return null;var n=+v;return isNaN(n)?null:n}
function rkFmt(v){return v===null?'-':String(Math.round(v*10)/10)}
function rkAvg(a){var s=0,n=0;for(var i=0;i<a.length;i++){var v=rkNum(a[i]);if(v!==null){s+=v;n++}}return n?s/n:null}
function rkIso(d){var p=function(x){return String(x).padStart(2,'0')};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function rkPreset(k){var n=new Date(),a,b,l;
if(k==='bulan'){a=new Date(n.getFullYear(),n.getMonth(),1);b=new Date(n.getFullYear(),n.getMonth()+1,0);l=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')}
else if(k==='30'){b=n;a=new Date(n.getTime()-29*864e5);l='30hari-'+rkIso(n)}
else if(k==='semester'){var g=n.getMonth()<6?1:2;a=new Date(n.getFullYear(),g===1?0:6,1);b=new Date(n.getFullYear(),g===1?6:12,0);l=n.getFullYear()+'-S'+g}
else{a=new Date(n.getFullYear(),0,1);b=new Date(n.getFullYear(),11,31);l=String(n.getFullYear())}
RK.dari=rkIso(a);RK.sampai=rkIso(b);RK.periode=l}
function rkFrom(){return RK.dari?new Date(RK.dari+'T00:00:00').getTime():0}
function rkTo(){return RK.sampai?new Date(RK.sampai+'T23:59:59').getTime():8640000000000000}
function rkCls(v){var n=rkNum(v);if(n===null)return 'rk-na';return n>=RK.kkm?'rk-ok':'rk-no'}
function rkTabs(active){var view=document.getElementById('view');if(!view)return;var d=document.createElement('div');d.className='tabs rk-tabs';
var mk=function(id,lb){return '<button class="tab'+(active===id?' on':'')+'" data-rk="'+id+'">'+lb+'</button>'};
d.innerHTML=mk('hasil','Hasil')+mk('rekap','Rekap Kelas')+mk('raport','Raport');
view.insertBefore(d,view.firstChild);
var bs=d.querySelectorAll('[data-rk]');for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){var t=b.getAttribute('data-rk');if(t==='hasil'){window.__rkHasil(RK.all)}else if(t==='rekap'){rekapView(RK.all)}else{raportView(RK.all)}}})(bs[i])}}
async function rkLoad(){
RK.reads=0;var s=Sess.get();RK.all=!!RK.all;
var st=await appSettings();RK.kkm=rkNum(st.kkm)===null?75:rkNum(st.kkm);
var res=await Promise.all([
Quota.cached('rk_siswa',300000,function(){return db.collection('users').where('role','==','siswa').get().then(function(sn){RK.reads+=sn.size;return sn.docs.map(function(d){return {id:d.id,nama:d.data().nama,kelas:d.data().kelas||''}})})}),
Quota.cached('paket_'+(RK.all?'all':s.id),120000,function(){var q=RK.all?db.collection('paket').get():db.collection('paket').where('guruId','==',s.id).get();return q.then(function(sn){RK.reads+=sn.size;return sn.docs.map(function(d){var p={id:d.id};var dd=d.data();for(var k in dd)p[k]=dd[k];if(!p.jenis)p.jenis=p.mode==='latihan'?'latihan':'tka';return p})})}),
Quota.cached('mapel',600000,function(){return mapelList()}),
Quota.cached('rk_h_'+(RK.all?'all':s.id)+'_'+RK.dari+'_'+RK.sampai,300000,function(){
var q=db.collection('hasil');
if(!RK.all)q=q.where('guruId','==',s.id);else q=q.where('createdAt','>=',rkFrom()).where('createdAt','<=',rkTo());
return q.limit(500).get().then(function(sn){RK.reads+=sn.size;return sn.docs.map(function(d){return d.data()})})})
]);
RK.students=res[0];RK.pakets=res[1];RK.mapels=res[2];RK.hasil=res[3];
if(!RK.kelas){var ks=rkKelasList();RK.kelas=ks[0]||''}
RK.key=rkKey();
var doc=null;try{var d=await db.collection('rekap').doc(RK.key).get();RK.reads+=1;if(d.exists)doc=d.data()}catch(e){}
RK.kolom=(doc&&doc.kolom)||[];RK.nilai=(doc&&doc.nilai)||{};RK.catatan=(doc&&doc.catatan)||{};
if(doc&&doc.dari&&!RK.dari){RK.dari=doc.dari;RK.sampai=doc.sampai}
RK.dirty=false;RK.loaded=true}
function rkKelasList(){var m={};for(var i=0;i<RK.students.length;i++){var k=RK.students[i].kelas;if(k)m[k]=1}return Object.keys(m).sort()}
function rkSiswa(){var out=[];for(var i=0;i<RK.students.length;i++){if(RK.students[i].kelas===RK.kelas)out.push(RK.students[i])}
var cols=rkPaketCols(),av={};
for(var j=0;j<out.length;j++){var a=rkRowAvg(out[j].id,cols);av[out[j].id]=(a===null?-1:a)}
return out.sort(function(x,y){var d=av[y.id]-av[x.id];if(d)return d;return String(x.nama||'').localeCompare(String(y.nama||''))})}

   function rkStats(sis,cols){
  var rows=[],vals=[],rem=[],none=[];
  for(var i=0;i<sis.length;i++){var a=rkRowAvg(sis[i].id,cols);rows.push({s:sis[i],v:a});if(a===null){none.push(sis[i])}else{vals.push(a);if(a<RK.kkm)rem.push({s:sis[i],v:a})}}
  var sv=vals.slice().sort(function(x,y){return x-y}),n=sv.length,sum=0;
  for(var j=0;j<n;j++)sum+=sv[j];
  var avg=n?Math.round(sum/n*10)/10:null;
  var med=n?(n%2?sv[(n-1)/2]:Math.round((sv[n/2-1]+sv[n/2])/2*10)/10):null;
  var tuntas=0;for(var k=0;k<n;k++)if(sv[k]>=RK.kkm)tuntas++;
  var per=[];
  for(var c2=0;c2<cols.length;c2++){var pn=0,ps=0;
  for(var d=0;d<sis.length;d++){var v2=rkAuto(sis[d].id,cols[c2].id);if(v2!==null){pn++;ps+=v2}}
  if(pn)per.push({id:cols[c2].id,judul:cols[c2].judul||cols[c2].id,avg:Math.round(ps/pn*10)/10,n:pn})}
  per.sort(function(x,y){return x.avg-y.avg});
  var pkMap={};for(var m=0;m<RK.pakets.length;m++)pkMap[RK.pakets[m].id]=RK.pakets[m];
  var hs=rkHasilF(),byS={};
  for(var h=0;h<hs.length;h++){var o=hs[h];if(!byS[o.siswaId])byS[o.siswaId]=[];byS[o.siswaId].push(o)}
  var att=[];
  for(var w=0;w<sis.length;w++){
  var sid=sis[w].id,ls=byS[sid]||[];if(!ls.length)continue;
  var kos=0,tab=0,habis=0;
  for(var q=0;q<ls.length;q++){var r=ls[q];kos+=(+r.kosong||0);tab+=(+r.tabCount||0);
  var pk=pkMap[r.paketId],lim=(pk&&pk.durasi)?(+pk.durasi*60):0;
  if(lim&&(+r.detik||0)>=lim-2)habis++}
  var fl=[];if(kos>0)fl.push('kosong '+kos);if(habis>0)fl.push('waktu habis '+habis+'x');if(tab>=3)fl.push('pindah tab '+tab+'x');
  if(fl.length)att.push({s:sis[w],txt:fl.join(' • '),sev:fl.length*1000+kos*10+tab})}
  att.sort(function(x,y){return y.sev-x.sev});
  return {rows:rows,vals:vals,rem:rem,none:none,n:n,total:sis.length,avg:avg,med:med,min:n?sv[0]:null,max:n?sv[n-1]:null,
  tuntas:tuntas,belum:n-tuntas,pct:n?Math.round(tuntas/n*100):0,per:per,att:att,
  top:rows.filter(function(o){return o.v!==null}).slice(0,3)}
  }
  function rkSummary(sis,cols){
  if(!sis.length){RK.sum=null;return ''}
  var S=rkStats(sis,cols);RK.sum=S;
  var tot=S.total||1,wT=Math.round(S.tuntas/tot*100),wB=Math.round(S.belum/tot*100),wN=Math.max(0,100-wT-wB);
  var h='<div class="card rk-sum"><div class="row spread"><b>'+I('chart',15)+' Ringkasan Rekap Kelas</b><div class="row"><span class="mut">'+esc(RK.kelas)+' • '+esc(RK.periode)+'</span><button class="btn ghost" id="rkWa" title="Salin ringkasan untuk WhatsApp">'+I('copy',15)+' Salin WA</button></div></div>';
  h+='<div class="rk-meta" style="margin-top:8px"><span class="chip">Dinilai <b>'+S.n+'/'+S.total+'</b></span><span class="chip">Rata-rata <b>'+rkFmt(S.avg)+'</b></span><span class="chip">Median <b>'+rkFmt(S.med)+'</b></span><span class="chip">Rentang <b>'+rkFmt(S.min)+'–'+rkFmt(S.max)+'</b></span><span class="chip">KKTP <b>'+RK.kkm+'</b></span><span class="chip '+(S.pct>=100?'tx-ok':(S.pct>=50?'':'tx-err'))+'">Ketuntasan <b>'+S.pct+'%</b></span></div>';
  h+='<div class="rk-barlab"><span>Ketuntasan</span><b>'+S.tuntas+'/'+S.n+' siswa ≥ KKTP</b></div><div class="rk-bar2"><i class="ok" style="width:'+S.pct+'%"></i><i class="no" style="width:'+(100-S.pct)+'%"></i></div>';
  h+='<div class="rk-barlab"><span>Distribusi</span><b>Tuntas '+S.tuntas+' • Belum '+S.belum+' • Belum dinilai '+S.none.length+'</b></div><div class="rk-bar2"><i class="ok" style="width:'+wT+'%"></i><i class="no" style="width:'+wB+'%"></i><i class="na" style="width:'+wN+'%"></i></div>';
  if(S.top.length)h+='<div class="rk-top">'+S.top.map(function(o,i){return '<span class="chip"><b>'+(i+1)+'. '+esc(o.s.nama)+'</b> '+rkFmt(o.v)+'</span>'}).join('')+'</div>';
  if(S.per.length){var hard=S.per[0],easy=S.per[S.per.length-1];
  h+='<div class="rk-meta" style="margin-top:8px"><span class="chip tx-err">'+I('down',13)+' Tersulit: <b>'+esc(hard.judul)+'</b> '+hard.avg+' ('+hard.n+' siswa)</span>'+(S.per.length>1?'<span class="chip tx-ok">'+I('up',13)+' Termudah: <b>'+esc(easy.judul)+'</b> '+easy.avg+' ('+easy.n+' siswa)</span>':'')+'</div>'}
  if(S.att.length)h+='<details class="rk-att"><summary>'+I('alert',14)+' Perlu perhatian ('+S.att.length+' siswa)</summary><div class="rk-rembody">'+S.att.map(function(o){return '<div class="rk-remrow"><span>'+esc(o.s.nama)+' <span class="mut">'+esc(o.s.id)+'</span></span><b class="tx-err">'+esc(o.txt)+'</b></div>'}).join('')+'</div></details>';
  if(!S.n)h+='<p class="mut" style="margin:8px 0 0">'+I('info',14)+' Belum ada nilai pada periode/filter ini.</p>';
  else if(S.rem.length)h+='<details class="rk-rem"><summary>'+I('alert',14)+' Mengulang / Remidi ('+S.rem.length+' siswa) — nilai di bawah KKTP '+RK.kkm+'</summary><div class="rk-rembody">'+S.rem.map(function(o){return '<div class="rk-remrow"><span>'+esc(o.s.nama)+' <span class="mut">'+esc(o.s.id)+'</span></span><b class="tx-err">'+rkFmt(o.v)+'</b></div>'}).join('')+'</div></details>';
  else h+='<p class="mut" style="margin:8px 0 0">'+I('check',14)+' Tidak ada siswa di bawah KKTP.</p>';
  return h+'</div>'}
  function rkWaCopy(){
  var S=RK.sum;if(!S){toast('Belum ada ringkasan','warn');return}
  var t='*REKAP KELAS '+String(RK.kelas||'').toUpperCase()+'*\n';
  t+='Periode '+RK.periode+' ('+RK.dari+' s.d. '+RK.sampai+')\n';
  t+='KKTP '+RK.kkm+' • Dinilai '+S.n+'/'+S.total+'\n\n*Peringkat*\n';
  var rank=S.rows.filter(function(o){return o.v!==null});
  for(var i=0;i<rank.length;i++)t+=(i+1)+'. '+rank[i].s.nama+' — '+rkFmt(rank[i].v)+'\n';
  if(S.none.length)t+='\nBelum ada nilai: '+S.none.map(function(x){return x.nama}).join(', ')+'\n';
  t+='\nRata-rata '+rkFmt(S.avg)+' • Median '+rkFmt(S.med)+' • Rentang '+rkFmt(S.min)+'–'+rkFmt(S.max)+'\n';
  t+='Ketuntasan '+S.pct+'% ('+S.tuntas+'/'+S.n+')\n';
  if(S.per.length){t+='\nPaket tersulit: '+S.per[0].judul+' ('+S.per[0].avg+')\n';
  if(S.per.length>1)t+='Paket termudah: '+S.per[S.per.length-1].judul+' ('+S.per[S.per.length-1].avg+')\n'}
  if(S.rem.length){t+='\n*Remidi ('+S.rem.length+')*\n';for(var j=0;j<S.rem.length;j++)t+='- '+S.rem[j].s.nama+' — '+rkFmt(S.rem[j].v)+'\n'}
  if(S.att.length){t+='\n*Perlu perhatian*\n';for(var k=0;k<S.att.length;k++)t+='- '+S.att[k].s.nama+' — '+S.att[k].txt+'\n'}
  copyText(t);
  }
  
   
function rkHasilF(){var f=rkFrom(),t=rkTo(),out=[];
for(var i=0;i<RK.hasil.length;i++){var h=RK.hasil[i];if(h.siswaId==='preview')continue;
if((h.kelas||'')!==RK.kelas)continue;var c=h.createdAt||0;if(c<f||c>t)continue;
if(RK.mapel&&h.mapel!==RK.mapel)continue;if(RK.jenis&&h.jenis!==RK.jenis)continue;out.push(h)}return out}
function rkPaketCols(){var hs=rkHasilF(),used={};for(var i=0;i<hs.length;i++)used[hs[i].paketId]=1;
var out=[];for(var j=0;j<RK.pakets.length;j++){var p=RK.pakets[j];if(!used[p.id])continue;
if(RK.sel&&Object.keys(RK.sel).length&&!RK.sel[p.id])continue;
if(p.kelas&&p.kelas!=='ALL'&&String(p.kelas).split(',').map(function(x){return x.trim()}).indexOf(RK.kelas)<0)continue;
out.push(p)}return out.sort(function(a,b){return (a.judul||'').localeCompare(b.judul||'')})}
function rkAuto(sid,pid){var hs=rkHasilF(),a=[];for(var i=0;i<hs.length;i++){var h=hs[i];if(h.siswaId===sid&&h.paketId===pid)a.push(h)}
if(!a.length)return null;
if(RK.mode==='last'){a.sort(function(x,y){return (y.createdAt||0)-(x.createdAt||0)});return rkNum(a[0].skor)}
if(RK.mode==='avg'){var v=[];for(var j=0;j<a.length;j++)v.push(a[j].skor);return rkAvg(v)}
var best=null;for(var k=0;k<a.length;k++){var n=rkNum(a[k].skor);if(n!==null&&(best===null||n>best))best=n}return best}
function rkMan(sid,kid){var r=RK.nilai[sid];if(!r)return null;return rkNum(r[kid])}
function rkSetMan(sid,kid,val){if(!RK.nilai[sid])RK.nilai[sid]={};if(val===''){delete RK.nilai[sid][kid]}else{var n=rkNum(val);if(n!==null)RK.nilai[sid][kid]=n}RK.dirty=true;rkPaint()}
function rkRowAvg(sid,cols){var a=[];for(var i=0;i<cols.length;i++)a.push(rkAuto(sid,cols[i].id));for(var j=0;j<RK.kolom.length;j++)a.push(rkMan(sid,RK.kolom[j].id));return rkAvg(a)}
async function rkSave(msg){var s=Sess.get();
var data={kelas:RK.kelas,periode:RK.periode,dari:RK.dari,sampai:RK.sampai,kolom:RK.kolom,nilai:RK.nilai,catatan:RK.catatan,guruId:s.id,updatedAt:Date.now()};
try{await db.collection('rekap').doc(RK.key).set(data);RK.dirty=false;Quota.del('rk_doc_'+RK.key);toast(msg||'Tersimpan');rkPaint()}catch(e){toast(e.message||'Gagal simpan','err')}}
function rkPaint(){var b=document.getElementById('rkSave');if(b){b.disabled=!RK.dirty;b.innerHTML=I('save')+(RK.dirty?' Simpan *':' Tersimpan')}
var st=document.getElementById('rkStat');if(st)st.textContent=RK.reads+' dok dibaca • '+rkSiswa().length+' siswa • '+rkPaketCols().length+' paket auto • '+RK.kolom.length+' kolom manual'}
function rkToolbar(){var ks=rkKelasList(),mn={};for(var i=0;i<RK.mapels.length;i++)mn[RK.mapels[i].id]=RK.mapels[i].nama;
var isAdmin=Sess.get().role==='admin';
var h='<div class="card"><div class="row">';
h+='<select class="input" id="rkKelas" style="max-width:150px">'+(ks.length?ks.map(function(k){return '<option value="'+esc(k)+'"'+(k===RK.kelas?' selected':'')+'>'+esc(k)+'</option>'}).join(''):'<option value="">(belum ada kelas)</option>')+'</select>';
h+='<input class="input" id="rkPeriode" value="'+esc(RK.periode)+'" placeholder="Label periode" style="max-width:150px">';
h+='<input class="input" id="rkDari" type="date" value="'+esc(RK.dari)+'" style="max-width:150px"><input class="input" id="rkSampai" type="date" value="'+esc(RK.sampai)+'" style="max-width:150px">';
h+='</div><div class="row" style="margin-top:6px">';
h+='<button class="btn ghost" data-pre="bulan">Bulan ini</button><button class="btn ghost" data-pre="30">30 hari</button><button class="btn ghost" data-pre="semester">Semester</button><button class="btn ghost" data-pre="tahun">Tahun</button>';
h+='</div><div class="row" style="margin-top:6px">';
h+='<select class="input" id="rkMapel" style="max-width:160px"><option value="">Semua mapel</option>'+RK.mapels.map(function(m){return '<option value="'+m.id+'"'+(RK.mapel===m.id?' selected':'')+'>'+esc(m.nama)+'</option>'}).join('')+'</select>';
h+='<select class="input" id="rkJenis" style="max-width:150px"><option value="">Semua jenis</option>'+JENIS_ORDER.map(function(j){return '<option value="'+j+'"'+(RK.jenis===j?' selected':'')+'>'+jenisInfo(j).label+'</option>'}).join('')+'</select>';
h+='<select class="input" id="rkMode" style="max-width:140px"><option value="best"'+(RK.mode==='best'?' selected':'')+'>Nilai terbaik</option><option value="last"'+(RK.mode==='last'?' selected':'')+'>Nilai terakhir</option><option value="avg"'+(RK.mode==='avg'?' selected':'')+'>Rata-rata</option></select>';
h+='<label class="row" style="gap:4px"><span class="mut">KKTP</span><input class="input" id="rkKkm" type="number" min="0" max="100" value="'+RK.kkm+'" style="max-width:76px"></label>';
h+='</div><div class="row" style="margin-top:6px"><button class="btn pri" id="rkLoad">'+I('refresh')+' Muat</button><button class="btn ghost" id="rkSave" disabled>'+I('save')+' Tersimpan</button><button class="btn ghost" id="rkAddKol">'+I('plus')+' Kolom manual</button><button class="btn ghost" id="rkCsv">'+I('download')+' CSV</button><button class="btn ghost" id="rkPrint">'+I('book')+' Cetak</button></div>';
h+='<p class="mut" id="rkStat" style="margin-top:8px"></p></div>';return h}
function rkBindToolbar(rerender){
var g=function(id){return document.getElementById(id)};
g('rkKelas').onchange=function(){RK.kelas=this.value;RK.sel={};rerender()};
g('rkPeriode').onchange=function(){RK.periode=this.value.trim();rerender()};
g('rkDari').onchange=function(){RK.dari=this.value;rerender()};
g('rkSampai').onchange=function(){RK.sampai=this.value;rerender()};
g('rkMapel').onchange=function(){RK.mapel=this.value;rerender()};
g('rkJenis').onchange=function(){RK.jenis=this.value;rerender()};
g('rkMode').onchange=function(){RK.mode=this.value;rerender()};
var kk=g('rkKkm');if(kk&&!kk.disabled)kk.onchange=async function(){var n=rkNum(this.value);if(n===null)return;RK.kkm=n;try{await db.collection('settings').doc('app').set({kkm:n},{merge:true});clearSetCache();toast('KKTP disimpan')}catch(e){toast(e.message,'err')}rerender()};
var pres=document.querySelectorAll('[data-pre]');for(var i=0;i<pres.length;i++){(function(b){b.onclick=function(){rkPreset(b.getAttribute('data-pre'));rerender()}})(pres[i])}
g('rkLoad').onclick=function(){Quota.del('rk_h_'+(RK.all?'all':Sess.get().id)+'_'+RK.dari+'_'+RK.sampai);rerender()};
g('rkSave').onclick=function(){rkSave()};
g('rkAddKol').onclick=function(){var n=prompt('Nama kolom manual (mis. Tugas 1 / Praktik / Keaktifan):','');if(!n)return;var mx=prompt('Nilai maksimum kolom ini:','100');var m=rkNum(mx);RK.kolom.push({id:'k'+Date.now(),nama:n.trim(),maks:m===null?100:m});RK.dirty=true;rerender()};
g('rkCsv').onclick=rkCsv;g('rkPrint').onclick=rkPrintRekap;var wa=document.getElementById('rkWa');if(wa)wa.onclick=rkWaCopy}
async function rekapView(all){RK.all=!!all;RK.tab='rekap';if(!RK.periode)rkPreset('bulan');
$('#view').innerHTML='<h1 class="ptitle">Rekap Kelas</h1><div class="card empty">Memuat data…</div>';
await rkLoad();rekapRender()}
function rekapRender(){var cols=rkPaketCols(),sis=rkSiswa();
var h='<h1 class="ptitle">Rekap Kelas</h1>'+rkToolbar()+rkSummary(sis,cols);
if(!sis.length){h+='<div class="card empty">Belum ada siswa di kelas ini.</div>'}
else{
h+='<div class="card"><div class="rk-wrap"><table class="rk-tbl"><thead><tr><th class="rk-stick">Nama</th>';
for(var i=0;i<cols.length;i++)h+='<th title="'+esc(cols[i].judul)+'">'+esc((cols[i].judul||'').slice(0,18))+'<div class="mut rk-sub">'+jenisInfo(cols[i].jenis).label+'</div></th>';
for(var j=0;j<RK.kolom.length;j++)h+='<th class="rk-man">'+esc(RK.kolom[j].nama)+'<div class="rk-sub"><button class="ibtn rk-delk" data-k="'+RK.kolom[j].id+'" title="Hapus kolom">'+I('x',12)+'</button></div></th>';
h+='<th>Rata</th></tr></thead><tbody>';
for(var a=0;a<sis.length;a++){var s=sis[a];h+='<tr><td class="rk-stick"><span class="badge b-pri rk-rank">'+(a+1)+'</span> <b>'+esc(s.nama)+'</b><div class="mut rk-sub">'+esc(s.id)+'</div></td>';
for(var b=0;b<cols.length;b++){var av=rkAuto(s.id,cols[b].id);h+='<td class="'+rkCls(av)+'">'+rkFmt(av)+'</td>'}
for(var c=0;c<RK.kolom.length;c++){var kid=RK.kolom[c].id,mv=rkMan(s.id,kid);h+='<td class="rk-man"><input class="rk-in" type="number" min="0" max="'+(RK.kolom[c].maks||100)+'" data-s="'+esc(s.id)+'" data-k="'+kid+'" value="'+(mv===null?'':mv)+'" placeholder="-"></td>'}
var ra=rkRowAvg(s.id,cols);h+='<td class="'+rkCls(ra)+'"><b>'+rkFmt(ra)+'</b></td></tr>'}
h+='</tbody><tfoot><tr><td class="rk-stick"><b>Rata kelas</b></td>';
for(var d=0;d<cols.length;d++){var col=[];for(var e=0;e<sis.length;e++)col.push(rkAuto(sis[e].id,cols[d].id));var ca=rkAvg(col);h+='<td class="'+rkCls(ca)+'">'+rkFmt(ca)+'</td>'}
for(var f=0;f<RK.kolom.length;f++){var mc=[];for(var g2=0;g2<sis.length;g2++)mc.push(rkMan(sis[g2].id,RK.kolom[f].id));var ma=rkAvg(mc);h+='<td class="'+rkCls(ma)+'">'+rkFmt(ma)+'</td>'}
var all=[];for(var i2=0;i2<sis.length;i2++)all.push(rkRowAvg(sis[i2].id,cols));var ta=rkAvg(all);h+='<td class="'+rkCls(ta)+'"><b>'+rkFmt(ta)+'</b></td></tr></tfoot></table></div>';
h+='<p class="mut" style="margin-top:8px">Sel kosong = <b>-</b> (tidak dihitung). KKTP '+RK.kkm+'. Kolom manual tersimpan per kelas+periode.</p></div>'}
$('#view').innerHTML=h;rkTabs('rekap');rkBindToolbar(rekapRender);rkPaint();
var ins=document.querySelectorAll('.rk-in');for(var k=0;k<ins.length;k++){(function(el){el.onchange=function(){rkSetMan(el.getAttribute('data-s'),el.getAttribute('data-k'),el.value)}})(ins[k])}
var dk=document.querySelectorAll('.rk-delk');for(var m=0;m<dk.length;m++){(function(b){b.onclick=async function(){var ok=await confirmBox('Hapus kolom manual ini beserta nilainya?','Hapus',{title:'Hapus Kolom',icon:'trash',danger:true});if(!ok)return;var id=b.getAttribute('data-k');RK.kolom=RK.kolom.filter(function(x){return x.id!==id});for(var sid in RK.nilai)delete RK.nilai[sid][id];RK.dirty=true;rekapRender()}})(dk[m])}}
function rkCsv(){var cols=rkPaketCols(),sis=rkSiswa(),head=['Peringkat','Nama','ID'];
for(var i=0;i<cols.length;i++)head.push(cols[i].judul);for(var j=0;j<RK.kolom.length;j++)head.push(RK.kolom[j].nama);head.push('Rata');
var lines=[head.join(';')];
for(var a=0;a<sis.length;a++){var r=[a+1,sis[a].nama,sis[a].id];
for(var b=0;b<cols.length;b++)r.push(rkFmt(rkAuto(sis[a].id,cols[b].id)));
for(var c=0;c<RK.kolom.length;c++)r.push(rkFmt(rkMan(sis[a].id,RK.kolom[c].id)));
r.push(rkFmt(rkRowAvg(sis[a].id,cols)));lines.push(r.map(function(x){return String(x==null?'':x).replace(/;/g,',')}).join(';'))}
download('rekap-'+RK.kelas+'-'+RK.periode+'.csv',lines.join('\n'),'text/csv')}
async function raportView(all){RK.all=!!all;RK.tab='raport';if(!RK.periode)rkPreset('bulan');
$('#view').innerHTML='<h1 class="ptitle">Raport Siswa</h1><div class="card empty">Memuat data…</div>';
await rkLoad();var sis=rkSiswa();if(!RK.siswa||!sis.some(function(x){return x.id===RK.siswa}))RK.siswa=sis.length?sis[0].id:'';raportRender()}
function raportRender(){var sis=rkSiswa(),cols=rkPaketCols(),s=null;
for(var i=0;i<sis.length;i++)if(sis[i].id===RK.siswa)s=sis[i];
var h='<h1 class="ptitle">Raport Siswa</h1>'+rkToolbar();
h+='<div class="card"><label class="field"><span>Pilih siswa</span><select class="input" id="rkSiswa">'+(sis.length?sis.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===RK.siswa?' selected':'')+'>'+esc(x.nama)+' ('+esc(x.id)+')</option>'}).join(''):'<option value="">(kosong)</option>')+'</select></label></div>';
if(s){
var hs=rkHasilF(),mine=[];for(var j=0;j<hs.length;j++)if(hs[j].siswaId===s.id)mine.push(hs[j]);
var byMap={},byJen={};for(var k=0;k<mine.length;k++){var m=mine[k],mk=m.mapelNama||m.mapel||'-',jk=m.jenis||'tka';(byMap[mk]=byMap[mk]||[]).push(m.skor);(byJen[jk]=byJen[jk]||[]).push(m.skor)}
h+='<div class="card" id="rkRap"><h2>'+esc(s.nama)+'</h2><p class="mut">'+esc(s.id)+' • '+esc(s.kelas)+' • Periode '+esc(RK.periode)+' ('+esc(RK.dari)+' s.d. '+esc(RK.sampai)+')</p>';
h+='<div class="tblwrap"><table class="tbl"><thead><tr><th>Mapel</th><th>Percobaan</th><th>Rata</th><th>Terbaik</th></tr></thead><tbody>';
var mks=Object.keys(byMap).sort();if(!mks.length)h+='<tr><td colspan="4" class="empty">Belum ada nilai otomatis pada periode ini.</td></tr>';
for(var a=0;a<mks.length;a++){var av=rkAvg(byMap[mks[a]]),bs=null;for(var b=0;b<byMap[mks[a]].length;b++){var n=rkNum(byMap[mks[a]][b]);if(n!==null&&(bs===null||n>bs))bs=n}
h+='<tr><td><b>'+esc(mks[a])+'</b></td><td>'+byMap[mks[a]].length+'</td><td class="'+rkCls(av)+'">'+rkFmt(av)+'</td><td class="'+rkCls(bs)+'">'+rkFmt(bs)+'</td></tr>'}
h+='</tbody></table></div>';
h+='<div class="tblwrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Jenis</th><th>Percobaan</th><th>Rata</th></tr></thead><tbody>';
for(var c=0;c<JENIS_ORDER.length;c++){var jj=JENIS_ORDER[c];if(!byJen[jj])continue;var ja=rkAvg(byJen[jj]);h+='<tr><td>'+jenisInfo(jj).label+'</td><td>'+byJen[jj].length+'</td><td class="'+rkCls(ja)+'">'+rkFmt(ja)+'</td></tr>'}
h+='</tbody></table></div>';
if(RK.kolom.length){h+='<div class="tblwrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Penilaian manual</th><th>Nilai</th><th>Maks</th></tr></thead><tbody>';
for(var d=0;d<RK.kolom.length;d++){var mv=rkMan(s.id,RK.kolom[d].id);h+='<tr><td>'+esc(RK.kolom[d].nama)+'</td><td class="rk-man"><input class="rk-in2" type="number" min="0" max="'+(RK.kolom[d].maks||100)+'" data-k="'+RK.kolom[d].id+'" value="'+(mv===null?'':mv)+'" placeholder="-"></td><td>'+(RK.kolom[d].maks||100)+'</td></tr>'}
h+='</tbody></table></div>'}
var fin=rkRowAvg(s.id,cols);
h+='<div class="row spread" style="margin-top:12px"><div><div class="mut">RATA-RATA AKHIR</div><div class="rk-big '+rkCls(fin)+'">'+rkFmt(fin)+'</div></div><div><span class="badge '+(fin!==null&&fin>=RK.kkm?'b-ok':'b-warn')+'">'+(fin===null?'BELUM ADA NILAI':(fin>=RK.kkm?'TUNTAS (KKTP '+RK.kkm+')':'BELUM TUNTAS (KKTP '+RK.kkm+')'))+'</span></div></div>';
h+='<label class="field" style="margin-top:12px"><span>Catatan guru</span><textarea class="input" id="rkCat" rows="3" placeholder="Catatan perkembangan siswa…">'+esc(RK.catatan[s.id]||'')+'</textarea></label>';
h+='<div class="row"><button class="btn pri" id="rkCatSave">'+I('save')+' Simpan Catatan</button><button class="btn ghost" id="rkRapPrint">'+I('book')+' Cetak Raport</button><button class="btn ghost" id="rkRapCsv">'+I('download')+' CSV</button></div></div>'}
else h+='<div class="card empty">Belum ada siswa di kelas ini.</div>';
$('#view').innerHTML=h;rkTabs('raport');rkBindToolbar(raportRender);rkPaint();
var sel=document.getElementById('rkSiswa');if(sel)sel.onchange=function(){RK.siswa=this.value;raportRender()};
var i2=document.querySelectorAll('.rk-in2');for(var q=0;q<i2.length;q++){(function(el){el.onchange=function(){rkSetMan(RK.siswa,el.getAttribute('data-k'),el.value);raportRender()}})(i2[q])}
var cs=document.getElementById('rkCatSave');if(cs)cs.onclick=function(){RK.catatan[RK.siswa]=document.getElementById('rkCat').value;rkSave('Catatan tersimpan')};
var rp=document.getElementById('rkRapPrint');if(rp)rp.onclick=function(){rkPrintRaport(s,cols)};
var rc=document.getElementById('rkRapCsv');if(rc)rc.onclick=function(){rkCsvRaport(s,cols)}}
function rkCsvRaport(s,cols){var lines=['Nama;'+s.nama,'ID;'+s.id,'Kelas;'+s.kelas,'Periode;'+RK.periode,'','Item;Nilai'];
for(var i=0;i<cols.length;i++)lines.push(cols[i].judul+';'+rkFmt(rkAuto(s.id,cols[i].id)));
for(var j=0;j<RK.kolom.length;j++)lines.push(RK.kolom[j].nama+';'+rkFmt(rkMan(s.id,RK.kolom[j].id)));
lines.push('Rata akhir;'+rkFmt(rkRowAvg(s.id,cols)));lines.push('Catatan;'+String(RK.catatan[s.id]||'').replace(/;/g,',').replace(/\n/g,' '));
download('raport-'+s.id+'-'+RK.periode+'.csv',lines.join('\n'),'text/csv')}
function rkPrint(html){var d=document.createElement('div');d.id='rkPrint';d.innerHTML=html;document.body.appendChild(d);document.body.classList.add('rk-printing');
var done=function(){document.body.classList.remove('rk-printing');if(d.parentNode)d.parentNode.removeChild(d);window.removeEventListener('afterprint',done)};
window.addEventListener('afterprint',done);setTimeout(function(){try{window.print()}catch(e){}},80);setTimeout(done,6000)}
async function rkHead(){var st=await appSettings();return '<div class="rk-ph"><h1>'+esc(st.namaLembaga||'Jagat Education Center')+'</h1><div>Laporan Hasil Belajar — Periode '+esc(RK.periode)+'</div><div>'+esc(RK.dari)+' s.d. '+esc(RK.sampai)+' • KKTP '+RK.kkm+'</div></div>'}
async function rkPrintRekap(){var cols=rkPaketCols(),sis=rkSiswa(),head=await rkHead();
var h=head+'<h2>Rekap Kelas '+esc(RK.kelas)+'</h2><table class="rk-pt"><thead><tr><th>No</th><th>Nama</th>';
for(var i=0;i<cols.length;i++)h+='<th>'+esc(cols[i].judul)+'</th>';for(var j=0;j<RK.kolom.length;j++)h+='<th>'+esc(RK.kolom[j].nama)+'</th>';h+='<th>Rata</th></tr></thead><tbody>';
for(var a=0;a<sis.length;a++){h+='<tr><td>'+(a+1)+'</td><td>'+esc(sis[a].nama)+'</td>';for(var b=0;b<cols.length;b++)h+='<td>'+rkFmt(rkAuto(sis[a].id,cols[b].id))+'</td>';for(var c=0;c<RK.kolom.length;c++)h+='<td>'+rkFmt(rkMan(sis[a].id,RK.kolom[c].id))+'</td>';h+='<td><b>'+rkFmt(rkRowAvg(sis[a].id,cols))+'</b></td></tr>'}
h+='</tbody></table><div class="rk-sign">Guru,<br><br><br>____________________</div>';rkPrint(h)}
async function rkPrintRaport(s,cols){var head=await rkHead(),hs=rkHasilF(),byMap={};
for(var i=0;i<hs.length;i++){var m=hs[i];if(m.siswaId!==s.id)continue;var k=m.mapelNama||m.mapel||'-';(byMap[k]=byMap[k]||[]).push(m.skor)}
var h=head+'<table class="rk-id"><tr><td>Nama</td><td>: <b>'+esc(s.nama)+'</b></td></tr><tr><td>ID</td><td>: '+esc(s.id)+'</td></tr><tr><td>Kelas</td><td>: '+esc(s.kelas)+'</td></tr></table>';
h+='<h3>A. Nilai Otomatis (per mapel)</h3><table class="rk-pt"><thead><tr><th>Mapel</th><th>Percobaan</th><th>Rata</th></tr></thead><tbody>';
var ks=Object.keys(byMap).sort();if(!ks.length)h+='<tr><td colspan="3">-</td></tr>';
for(var a=0;a<ks.length;a++)h+='<tr><td>'+esc(ks[a])+'</td><td>'+byMap[ks[a]].length+'</td><td>'+rkFmt(rkAvg(byMap[ks[a]]))+'</td></tr>';
h+='</tbody></table><h3>B. Penilaian Manual</h3><table class="rk-pt"><thead><tr><th>Aspek</th><th>Nilai</th><th>Maks</th></tr></thead><tbody>';
if(!RK.kolom.length)h+='<tr><td colspan="3">-</td></tr>';
for(var b=0;b<RK.kolom.length;b++)h+='<tr><td>'+esc(RK.kolom[b].nama)+'</td><td>'+rkFmt(rkMan(s.id,RK.kolom[b].id))+'</td><td>'+(RK.kolom[b].maks||100)+'</td></tr>';
var fin=rkRowAvg(s.id,cols);
h+='</tbody></table><div class="rk-fin">Rata-rata akhir: <b>'+rkFmt(fin)+'</b> — '+(fin===null?'belum ada nilai':(fin>=RK.kkm?'TUNTAS':'BELUM TUNTAS'))+' (KKTP '+RK.kkm+')</div>';
h+='<h3>C. Catatan Guru</h3><div class="rk-cat">'+(esc(RK.catatan[s.id]||'-').replace(/\n/g,'<br>'))+'</div>';
h+='<div class="rk-sign">Orang Tua/Wali,&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Guru,<br><br><br>________________&nbsp;&nbsp;&nbsp;&nbsp;________________</div>';rkPrint(h)}
(function(){var o=window.hasilView;if(!o||o.__rk)return;window.__rkHasil=o;
var w=function(all){RK.all=!!all;return Promise.resolve(o(all)).then(function(){rkTabs('hasil')})};w.__rk=true;window.hasilView=w})();
