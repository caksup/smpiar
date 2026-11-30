/* Live Editor: split desktop / tab HP, gutter baris, toolbar, template, autosave, impor strict */
const LiveMode={
templates:{
'PG':['1. [tipesoal:pg] Tulis soal di sini ...','A. opsi satu','B. opsi dua','C. opsi tiga','D. opsi empat','KUNCI: B','BAHAS: pembahasan.'].join('\n'),
'PGK':['1. [tipesoal:pgk] Pilih semua yang benar.','A. pernyataan satu','B. pernyataan dua','C. pernyataan tiga','D. pernyataan empat','KUNCI: A, C'].join('\n'),
'Kategori':['1. [tipesoal:kategori]','[labelkat:Benar;Salah]','Tentukan Benar/Salah!','* Pernyataan satu. (B)','* Pernyataan dua. (S)','* Pernyataan tiga. (B)'].join('\n'),
'Grup+Bacaan':['[grup]','[bc:Judul Bacaan]','[ct][t]Judul Bacaan[/t][/ct]','Isi bacaan atau stimulus. [b]Tebal[/b], [i]miring[/i].','[tabel:Data]','| Bulan | Nilai |','| Jan | 120 |','| Feb | 150 |','[/tabel]','[/bc]','1. [tipesoal:pg] Berdasarkan bacaan ...?','A. opsi','B. opsi','C. opsi','D. opsi','KUNCI: B','2. [tipesoal:kategori]','* Pernyataan satu. (B)','* Pernyataan dua. (S)','[/grup]'].join('\n'),
'Isian':['1. [tipesoal:isian] Hasil dari 12 × 8 = ...','KUNCI: 96 | sembilan puluh enam','SKOR: 2'].join('\n'),
'Media':['1. [tipesoal:pg] Perhatikan gambar berikut.','[urlg:https://placehold.co/600x200/png?text=Diagram|480]','A. opsi','B. opsi','C. opsi','D. opsi','KUNCI: A','BAHAS: pembahasan dengan [tc:biru]warna[/tc].'].join('\n'),
'Jodoh':['1. [tipesoal:jodoh] Jodohkan pernyataan dengan pasangannya!','[labeljodoh:Kolom A (Pernyataan);Kolom B (Pasangan)]','1. Pernyataan satu','2. Pernyataan dua','3. Pernyataan tiga','A. Jawaban A','B. Jawaban B','C. Jawaban C','D. Pengecoh','KUNCI: 1-B, 2-C, 3-A','SKOR: 3'].join('\n')
},
render(box){
  const E=Editor,key='je_live_'+(E.pid||'new');
  let last={soal:[],errors:[],warnings:[],stats:{}},tab='src',lastEl=null;
  const saved=localStorage.getItem(key);
  const initial=saved||this.templates['Grup+Bacaan'];
  box.innerHTML='<div class="card"><div class="row spread"><h3>'+I('code')+' Live Editor</h3><span class="draft-badge">'+I('save',14)+' autosave lokal</span></div>'+
  '<div class="bbbar">'+
  '<button type="button" data-o="[b]" data-c="[/b]"><b>B</b></button><button type="button" data-o="[i]" data-c="[/i]"><i>I</i></button><button type="button" data-o="[u]" data-c="[/u]"><u>U</u></button>'+
  '<button type="button" data-o="[sup]" data-c="[/sup]">x²</button><button type="button" data-o="[sub]" data-c="[/sub]">x₂</button>'+
  '<button type="button" data-o="[ct]" data-c="[/ct]">tengah</button><button type="button" data-tpl="tabel">tabel</button><button type="button" data-tpl="img">gambar</button><button type="button" data-tpl="audio">audio</button>'+
  '</div>'+
  '<div class="row" style="margin-bottom:10px"><select class="input" id="lvTpl" style="max-width:180px"><option value="">Sisip template…</option>'+Object.keys(this.templates).map(k=>'<option value="'+esc(k)+'">'+k+'</option>').join('')+'</select>'+
  '<button class="btn ghost" id="lvRapikan">'+I('refresh',16)+' Rapikan</button><button class="btn ghost" id="lvClear">'+I('trash',16)+' Bersihkan</button></div>'+
  '<div class="tabs"><button class="tab on" data-t="src">Sumber</button><button class="tab" data-t="prev">Pratinjau</button><button class="tab" data-t="prob">Masalah</button></div>'+
  '<div class="live-wrap"><div id="lvSrcPane"><div class="live-src"><pre class="gutter" id="lvGut"></pre><textarea id="lvSrc" class="input" spellcheck="false">'+esc(initial)+'</textarea></div></div>'+
  '<div id="lvPrevPane" class="pv-pane" hidden></div></div><div id="lvProb" hidden></div>'+
  '<div class="live-status"><span class="uchip ok" id="lvOk">✓ 0</span><span class="uchip err" id="lvErr">✗ 0</span><span class="uchip warn" id="lvWarn">⚠ 0</span><span class="mut" id="lvStat"></span><button class="btn pri" id="lvSave" disabled>'+I('save')+' Simpan Soal</button></div></div>';
  const src=$('#lvSrc'),gut=$('#lvGut');src.value=initial;lastEl=src;
  const updGut=()=>{const n=src.value.split('\n').length;gut.innerHTML=Array.from({length:n},(_,i)=>'<span>'+(i+1)+'</span>').join('');gut.scrollTop=src.scrollTop;};
  const run=()=>{
    localStorage.setItem(key,src.value);updGut();
    last=Soal.parse(src.value);
    $('#lvOk').textContent='✓ '+last.soal.length;$('#lvErr').textContent='✗ '+last.errors.length;$('#lvWarn').textContent='⚠ '+last.warnings.length;
    $('#lvStat').textContent='Baris '+src.value.split('\n').length+' • '+(last.stats.total||0)+' soal';
    $('#lvSave').disabled=!!last.errors.length||!last.soal.length;
    draw();
  };
  const draw=()=>{
    const mobile=innerWidth<960;
    $('#lvSrcPane').hidden=mobile&&tab!=='src';$('#lvPrevPane').hidden=mobile&&tab!=='prev';$('#lvProb').hidden=tab!=='prob';
    $$('.tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    if(tab==='prob'){
      const item=(p,cls)=>'<div class="prob '+cls+'" data-line="'+p.line+'"><span class="ln">baris '+p.line+'</span><span>'+esc(p.msg)+'</span></div>';
      $('#lvProb').innerHTML=(last.errors.length||last.warnings.length)?last.errors.map(p=>item(p,'err')).join('')+last.warnings.map(p=>item(p,'warn')).join(''):'<div class="card okbox">'+I('check')+' Tidak ada masalah.</div>';
      $$('#lvProb .prob').forEach(el=>el.onclick=()=>{const ln=+el.dataset.line,lines=src.value.split('\n');let pos=0;for(let i=0;i<ln-1;i++)pos+=lines[i].length+1;tab='src';draw();src.focus();src.setSelectionRange(pos,pos+(lines[ln-1]||'').length);});
    }else if(tab==='prev'||!mobile){if(last.soal.length)QR.list($('#lvPrevPane'),last.soal);else $('#lvPrevPane').innerHTML='<div class="card empty">Belum ada soal valid.</div>';}
  };
  src.oninput=debounce(run,450);
  src.onscroll=()=>{gut.scrollTop=src.scrollTop};
  $$('.bbbar button[data-o]').forEach(b=>b.onclick=()=>SoalTools.insert(lastEl,b.dataset.o,b.dataset.c,'teks'));
  $$('.bbbar button[data-tpl]').forEach(b=>b.onclick=()=>{
    const t=b.dataset.tpl;
    if(t==='tabel')SoalTools.insert(lastEl,'[tabel:Judul]\n| Kolom 1 | Kolom 2 |\n| data | data |\n[/tabel]','','');
    if(t==='img'){const u=prompt('URL gambar (http/https):');if(u&&BB.validUrl(u.trim()))SoalTools.insert(lastEl,'[urlg:'+u.trim()+'|480]','','');else if(u)toast('URL tidak valid','err');}
    if(t==='audio'){const u=prompt('URL audio (http/https):');if(u&&BB.validUrl(u.trim()))SoalTools.insert(lastEl,'[audio:'+u.trim()+']','','');else if(u)toast('URL tidak valid','err');}
  });
  $('#lvTpl').onchange=e=>{const k=e.target.value;if(!k)return;const tpl=LiveMode.templates[k];src.value=src.value.trim()?src.value.trim()+'\n\n'+tpl:tpl;e.target.value='';run();};
  $('#lvRapikan').onclick=()=>{src.value=src.value.replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n').trim()+'\n';run();toast('Teks dirapikan')};
  $('#lvClear').onclick=async()=>{if(await confirmBox('Bersihkan live editor? Draft lokal akan dihapus.','Bersihkan')){localStorage.removeItem(key);src.value='';run()}};
  $$('.tabs .tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
  addEventListener('resize',debounce(draw,200));
  $('#lvSave').onclick=async()=>{const __lb=$('#lvSave');if(__lb&&__lb.dataset._busy)return;
    if(last.errors.length||!last.soal.length)return;
    $('#lvSave');setBusy(__lb,true,'Menyimpan…');
    try{
      const base=E.soal.length,col=db.collection('paket').doc(E.pid).collection('soal');
      for(let i=0;i<last.soal.length;i+=400){const batch=db.batch();last.soal.slice(i,i+400).forEach((q,j)=>{const data=SoalTools.store(q);batch.set(col.doc(),{...data,no:base+i+j+1,createdAt:Date.now(),updatedAt:Date.now()})});await batch.commit();}
      await E.syncCount();await E.reloadSoal();localStorage.removeItem(key);
      toast(last.soal.length+' soal disimpan ✓');E.tab='soal';E.render();
    }catch(err){toast(err.message||'Gagal menyimpan','err');$('#lvSave');setBusy(__lb,false)}
  };
  run();
}
};
