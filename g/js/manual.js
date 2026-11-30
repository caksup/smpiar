/* Mode Manual: form per soal + toolbar BBCode + pratinjau live + validasi strict */
const ManualMode={
render(box){
  const E=Editor;
  let q=E.editQ?JSON.parse(JSON.stringify(E.editQ)):SoalTools.blank();
  if(!q.opsi||!q.opsi.length)q.opsi=SoalTools.blank().opsi;
  if(!q.pernyataan||!q.pernyataan.length)q.pernyataan=[{t:'',k:'B'}];
  if(!q.labelkat||q.labelkat.length!==2)q.labelkat=['Benar','Salah'];
if(!q.kiri||!q.kiri.length)q.kiri=[{k:'1',t:''},{k:'2',t:''}];
if(!q.kanan||!q.kanan.length)q.kanan=[{k:'A',t:''},{k:'B',t:''},{k:'C',t:''}];
if(!q.kunciJodoh||typeof q.kunciJodoh!=='object')q.kunciJodoh={};
  let lastEl=null;
  box.innerHTML='<div class="card"><div class="row spread"><h3>'+(E.editId?I('edit')+' Edit Soal':I('plus')+' Soal Manual')+'</h3>'+(E.editId?'<button class="btn ghost" id="mBatal">'+I('x',16)+' Batal Edit</button>':'')+'</div>'+
  SoalTools.toolbar(()=>lastEl)+
  '<form id="fManual">'+
  '<label class="field"><span>Bentuk Soal</span><select class="input" id="mTipe">'+Object.keys(Soal.TYPES).map(t=>'<option value="'+t+'"'+(q.tipe===t?' selected':'')+'>'+Soal.TYPES[t]+'</option>').join('')+'</select></label>'+
  '<label class="field"><span>Teks Soal (BBCode)</span><textarea class="input" id="mTeks" rows="4" placeholder="Tulis soal… toolbar di atas untuk format">'+esc(q.teks)+'</textarea></label>'+
  '<div class="grid2"><label class="field"><span>Judul Bacaan (opsional)</span><input class="input" id="mBcTitle" value="'+esc(q.bacaanTitle||'')+'"></label>'+
  '<label class="field"><span>ID Grup Bacaan (opsional, samakan antar soal)</span><input class="input" id="mGrup" value="'+esc(q.grupId||'')+'" placeholder="mis. bacaan-1"></label></div>'+
  '<label class="field"><span>Bacaan / Stimulus (opsional)</span><textarea class="input" id="mBc" rows="4" placeholder="[bc] tidak perlu ditulis di sini — langsung isi bacaan">'+esc(q.bacaan||'')+'</textarea></label>'+
  '<div id="mDyn"></div>'+
  '<div class="grid2"><label class="field"><span>Skor / poin</span><input class="input" id="mSkor" type="number" min="0.5" step="0.5" value="'+(q.skor||1)+'"></label></div>'+
  '<label class="field"><span>Pembahasan (opsional, BBCode)</span><textarea class="input" id="mBahas" rows="3">'+esc(q.bahas||'')+'</textarea></label>'+
  '<div id="mErr"></div><div class="row"><button class="btn pri" id="mSave">'+I('save')+' Simpan Soal</button><button type="button" class="btn ghost" id="mReset">'+I('refresh',16)+' Reset Form</button></div></form></div>'+
  '<div class="pv-pane"><div class="mut" style="margin-bottom:8px">'+I('eye',16)+' Pratinjau live (renderer siswa)</div><div id="mPrev"></div></div>';
  const sync=()=>{
    q.tipe=$('#mTipe').value;q.teks=$('#mTeks').value;q.bacaanTitle=$('#mBcTitle').value;q.grupId=$('#mGrup').value;q.bacaan=$('#mBc').value;q.skor=+$('#mSkor').value||1;q.bahas=$('#mBahas').value;
    if(q.tipe==='pg'||q.tipe==='pgk'){
      q.opsi=$$('.mOpt').map(inp=>({k:inp.dataset.k,t:inp.value}));
      q.kunci=$$('.mKey').filter(c=>c.checked).map(c=>c.value);
    }else if(q.tipe==='kategori'){
      const ts=$$('.mPsT'),ks=$$('.mPsK');
      q.pernyataan=ts.map((t,i)=>({t:t.value,k:ks[i].value}));
      q.labelkat=[$('#mLab1').value||'Benar',$('#mLab2').value||'Salah'];
    }else if(q.tipe==='jodoh'){
q.kiri=$$('.mJL').map((t,i)=>({k:String(i+1),t:t.value}));
q.kanan=$$('.mJR').map((t,i)=>({k:SoalTools.L[i]||String(i+1),t:t.value}));
const kj={};$$('.mJK').forEach((sel,i)=>{if(sel.value)kj[String(i+1)]=sel.value});q.kunciJodoh=kj;q.kunci=kj;
q.labeljodoh=[$('#mJLab1').value||'Kolom A',$('#mJLab2').value||'Kolom B'];
}else if(q.tipe==='uraian'){q.jawaban=($('#mJawU')?$('#mJawU').value:'').split('\n').map(x=>x.trim()).filter(Boolean);}else q.jawaban=$('#mJaw').value.split('\n').map(x=>x.trim()).filter(Boolean);
  };
  const drawDyn=()=>{
    let h='';
    if(q.tipe==='pg'||q.tipe==='pgk'){
      h='<div class="field"><span>Opsi — '+(q.tipe==='pg'?'tandai SATU kunci (radio)':'centang SEMUA kunci yang benar')+' • default 4, maks 8</span>'+
      q.opsi.map((o,i)=>'<div class="mrow"><label class="mkey"><input type="'+(q.tipe==='pg'?'radio':'checkbox')+'" name="mKey" class="mKey" value="'+o.k+'"'+(q.kunci.includes(o.k)?' checked':'')+'><b>'+o.k+'</b></label><textarea class="input mOpt" data-k="'+o.k+'" rows="2" placeholder="Teks opsi '+o.k+' (BBCode)">'+esc(o.t)+'</textarea><button type="button" class="ibtn mDelO" data-k="'+o.k+'">'+I('x',14)+'</button></div>').join('')+
      '<button type="button" class="btn ghost" id="mAddO">'+I('plus',16)+' Opsi</button></div>';
    }else if(q.tipe==='kategori'){
      h='<div class="grid2"><label class="field"><span>Label kolom 1 (kunci B)</span><input class="input" id="mLab1" value="'+esc(q.labelkat[0])+'"></label>'+
      '<label class="field"><span>Label kolom 2 (kunci S)</span><input class="input" id="mLab2" value="'+esc(q.labelkat[1])+'"></label></div>'+
      '<div class="field"><span>Pernyataan + kunci kanonik B/S</span>'+
      q.pernyataan.map((p,i)=>'<div class="mrow"><textarea class="input mPsT" rows="2" placeholder="Teks pernyataan">'+esc(p.t)+'</textarea><select class="input mPsK" style="max-width:80px"><option value="B"'+(p.k==='B'?' selected':'')+'>B</option><option value="S"'+(p.k==='S'?' selected':'')+'>S</option></select><button type="button" class="ibtn mDelP" data-i="'+i+'">'+I('x',14)+'</button></div>').join('')+
      '<button type="button" class="btn ghost" id="mAddP">'+I('plus',16)+' Pernyataan</button></div>';
    }else if(q.tipe==='jodoh'){
const kj=q.kunciJodoh||{};
h='<div class="grid2"><label class="field"><span>Label Kolom A (premis)</span><input class="input" id="mJLab1" value="'+esc((q.labeljodoh&&q.labeljodoh[0])||'Kolom A')+'"></label><label class="field"><span>Label Kolom B (respons)</span><input class="input" id="mJLab2" value="'+esc((q.labeljodoh&&q.labeljodoh[1])||'Kolom B')+'"></label></div>'+
'<div class="field"><span>Premis (kiri) — nomor otomatis</span>'+q.kiri.map((o,i)=>'<div class="mrow"><b class="mkey">'+(i+1)+'.</b><textarea class="input mJL" rows="2" placeholder="Teks premis '+(i+1)+' (BBCode)">'+esc(o.t)+'</textarea><button type="button" class="ibtn mDelJL" data-i="'+i+'">'+I('x',14)+'</button></div>').join('')+
'<button type="button" class="btn ghost" id="mAddJL">'+I('plus',16)+' Premis</button></div>'+
'<div class="field"><span>Respons (kanan) — huruf otomatis; boleh lebih banyak (pengecoh)</span>'+q.kanan.map((o,i)=>'<div class="mrow"><b class="mkey">'+o.k+'.</b><textarea class="input mJR" rows="2" placeholder="Teks respons '+o.k+' (BBCode)">'+esc(o.t)+'</textarea><button type="button" class="ibtn mDelJR" data-i="'+i+'">'+I('x',14)+'</button></div>').join('')+
'<button type="button" class="btn ghost" id="mAddJR">'+I('plus',16)+' Respons</button></div>'+
'<div class="field"><span>Kunci pasangan (premis → respons)</span>'+q.kiri.map((o,i)=>'<div class="mrow"><b class="mkey">'+(i+1)+' →</b><select class="input mJK" style="max-width:120px"><option value="">— pilih —</option>'+q.kanan.map(r=>'<option value="'+r.k+'"'+(kj[String(i+1)]===r.k?' selected':'')+'>'+r.k+'</option>').join('')+'</select></div>').join('')+'</div>';

    }else if(q.tipe==='uraian'){
h='<label class="field"><span>Kata kunci rubrik (satu per baris; skor proporsional terhadap kata kunci yang ditemukan)</span><textarea class="input" id="mJawU" rows="4" placeholder="kata kunci satu&#10;kata kunci dua">'+esc((q.jawaban||[]).join('\n'))+'</textarea></label>';
}
                                              else{
                                                    h='<label class="field"><span>Jawaban diterima (satu per baris, alternatif)</span><textarea class="input" id="mJaw" rows="3" placeholder="96&#10;sembilan puluh enam">'+esc(q.jawaban.join('\n'))+'</textarea></label>';
    }
    $('#mDyn').innerHTML=h;
    $$('.mDelO').forEach(b=>b.onclick=()=>{sync();q.opsi=q.opsi.filter(o=>o.k!==b.dataset.k);q.kunci=q.kunci.filter(k=>k!==b.dataset.k);drawDyn();prev()});
    $$('.mDelP').forEach(b=>b.onclick=()=>{sync();q.pernyataan.splice(+b.dataset.i,1);drawDyn();prev()});
    const ao=$('#mAddO');if(ao)ao.onclick=()=>{sync();if(q.opsi.length>=8)return toast('Maksimal 8 opsi','warn');q.opsi.push({k:SoalTools.L[q.opsi.length],t:''});drawDyn();prev()};
    const ap=$('#mAddP');if(ap)ap.onclick=()=>{sync();q.pernyataan.push({t:'',k:'B'});drawDyn();prev()};
                          $$('.mDelJL').forEach(b=>b.onclick=()=>{sync();q.kiri.splice(+b.dataset.i,1);q.kiri=q.kiri.map((o,i)=>({k:String(i+1),t:o.t}));drawDyn();prev()});
                          $$('.mDelJR').forEach(b=>b.onclick=()=>{sync();q.kanan.splice(+b.dataset.i,1);q.kanan=q.kanan.map((o,i)=>({k:SoalTools.L[i]||String(i+1),t:o.t}));drawDyn();prev()});
                          const ajl=$('#mAddJL');if(ajl)ajl.onclick=()=>{sync();if(q.kiri.length>=8)return toast('Maksimal 8 premis','warn');q.kiri.push({k:String(q.kiri.length+1),t:''});drawDyn();prev()};
                          const ajr=$('#mAddJR');if(ajr)ajr.onclick=()=>{sync();if(q.kanan.length>=8)return toast('Maksimal 8 respons','warn');q.kanan.push({k:SoalTools.L[q.kanan.length]||String(q.kanan.length+1),t:''});drawDyn();prev()};
  };
  const prev=()=>{
    sync();const c=SoalTools.clean(q);
    const val=SoalTools.validate(c);
    $('#mErr').innerHTML=val.errors.length?'<div class="card err"><b>'+I('alert',16)+' '+val.errors.length+' error:</b><br>'+val.errors.map(esc).join('<br>')+'</div>':(val.warnings.length?'<div class="card" style="background:var(--warnbg)"><b class="tx-ok">'+I('check',16)+' Valid ✓</b> '+val.warnings.map(esc).join(' • ')+'</div>':'<div class="card okbox">'+I('check')+' Valid ✓ — siap disimpan</div>');
    QR.list($('#mPrev'),[c]);
  };
  box.addEventListener('focusin',e=>{if(e.target.matches('textarea,input[type="text"],input:not([type])'))lastEl=e.target});
  box.addEventListener('input',debounce(prev,400));
  $('#mTipe').onchange=()=>{sync();if(q.tipe==='pg'&&q.kunci.length>1)q.kunci=q.kunci.slice(0,1);if(q.tipe==='jodoh'){if(!q.kiri||!q.kiri.length)q.kiri=[{k:'1',t:''},{k:'2',t:''}];if(!q.kanan||!q.kanan.length)q.kanan=[{k:'A',t:''},{k:'B',t:''},{k:'C',t:''}];if(!q.kunciJodoh)q.kunciJodoh={}}drawDyn();prev()};
  const bt=$('#mBatal');if(bt)bt.onclick=()=>{E.editQ=null;E.editId=null;E.tab='soal';E.render()};
  $('#mReset').onclick=()=>{E.editQ=null;E.editId=null;ManualMode.render(box)};
  $('#fManual').onsubmit=async e=>{
    e.preventDefault();sync();const __mb=$('#mSave');if(__mb&&__mb.dataset._busy)return;
    const c=SoalTools.clean(q),val=SoalTools.validate(c);
    if(val.errors.length){prev();return toast('Perbaiki '+val.errors.length+' error dulu','err')}
    $('#mSave');setBusy(__mb,true,'Menyimpan…');
    try{
      const data=SoalTools.store(c);const col=db.collection('paket').doc(E.pid).collection('soal');
      if(E.editId)await col.doc(E.editId).update({...data,updatedAt:Date.now()});
      else await col.add({...data,no:E.soal.length+1,createdAt:Date.now(),updatedAt:Date.now()});
      await E.syncCount();await E.reloadSoal();
      toast('Soal disimpan ✓');E.editQ=null;E.editId=null;E.tab='soal';E.render();
    }catch(err){toast(err.message||'Gagal menyimpan','err')}
    $('#mSave');setBusy(__mb,false);
  };
  drawDyn();prev();
}
};
