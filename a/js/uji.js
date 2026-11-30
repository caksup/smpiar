/* Halaman Uji Parser: tempel → cek → pratinjau / masalah / JSON */
const UJI_SAMPLES={
'PG 4 opsi':['1. [tipesoal:pg] Ibukota Provinsi Jawa Timur adalah ...','A. Bandung','B. Semarang','C. Surabaya','D. Medan','KUNCI: C','BAHAS: Surabaya ibukota Jawa Timur.'].join('\n'),
'PGK MCMA':['1. [tipesoal:pgk] Pilih semua bilangan genap.','A. 2','B. 3','C. 4','D. 9','KUNCI: A, C','BAHAS: 2 dan 4 habis dibagi 2.'].join('\n'),
'Kategori B/S':['1. [tipesoal:kategori]','[bc:Data Toko]','[ct][t]Penjualan Toko Maju[/t][/ct]','[tabel:Unit terjual]','| Bulan | Terjual |','| Jan | 120 |','| Feb | 150 |','[/tabel]','[/bc]','Tentukan [b]Benar[/b] atau [b]Salah[/b]!','* Penjualan Februari lebih tinggi dari Januari. (B)','* Total Jan–Feb adalah 300 unit. (S)','* Kenaikan Jan ke Feb adalah 25%. (B)','BAHAS: Total 270; kenaikan 30/120 = 25%.'].join('\n'),
'Kategori Mendukung':['1. [tipesoal:kategori]','[labelkat:Mendukung;Tidak Mendukung]','[bc:Antre]','Seorang pemuda menyerobot antrean. Seorang ibu menegur, "Kita harus membudayakan antre."','[/bc]','Klik [b]Mendukung[/b] / [b]Tidak Mendukung[/b]!','* Semua orang yang mengantre ingin cepat dilayani. (B)','* Antrean hanya berlaku untuk orang tua. (S)','* Aturan antrean harus dihormati semua orang. (B)'].join('\n'),
'Grup + Bacaan':['[grup]','[bc:Hobi Membaca]','Danu membaca [b]219[/b] halaman, Antok [b]170[/b], Caca [b]287[/b].','[/bc]','1. [tipesoal:pg] Siapa membaca paling banyak?','A. Danu','B. Antok','C. Caca','D. Sama banyak','KUNCI: C','2. [tipesoal:kategori]','* Antok membaca lebih sedikit dari Danu. (B)','* Caca membaca kurang dari 200 halaman. (S)','3. [tipesoal:isian] Total halaman Danu dan Antok = ...','KUNCI: 389 | tiga ratus delapan puluh sembilan','[/grup]'].join('\n'),
'Isian':['1. [tipesoal:isian] Hasil dari 12 × 8 = ...','KUNCI: 96 | sembilan puluh enam','SKOR: 2','BAHAS: 12 × 8 = 96.'].join('\n'),
'Media + Tabel':['1. [tipesoal:pg] Perhatikan diagram. [tc:biru]Biru[/tc] menunjukkan ...','[urlg:https://placehold.co/600x200/png?text=Diagram+Batang|480]','A. Penjualan','B. Pembelian','C. Stok','D. Retur','KUNCI: A','2. [tipesoal:pg] Rumus air adalah ...','A. H[sub]2[/sub]O','B. CO[sub]2[/sub]','C. O[sub]2[/sub]','D. NaCl','KUNCI: A','3. Dengarkan audio lalu jawab.','[audio:https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3]','A. Suara hewan','B. Suara kendaraan','C. Suara musik','D. Suara air','KUNCI: A'].join('\n'),
'Opsi Gambar/Tabel':['1. [tipesoal:pg] Manakah gambar segi empat?','[opg:A|https://placehold.co/120x120/png?text=Kotak]','[opg:B|https://placehold.co/120x120/png?text=Segitiga]','KUNCI: A','2. [tipesoal:pg] Pasangan nilai yang tepat (y = 2x)?','[opt:A]','[tabel]','| x | y |','| 1 | 2 |','| 2 | 4 |','[/tabel]','[/opt]','[opt:B]','[tabel]','| x | y |','| 1 | 3 |','| 2 | 5 |','[/tabel]','[/opt]','KUNCI: A'].join('\n')
};
function ujiView(){
  $('#view').innerHTML='<h1 class="ptitle">Uji Parser BBCode</h1>'+
  '<p class="mut" style="margin:-6px 0 12px">Tempel soal → cek otomatis. <b class="tx-err">Error memblokir simpan</b>; warning boleh. Pratinjau = tampilan siswa.</p>'+
  '<div class="samples">'+Object.keys(UJI_SAMPLES).map(k=>'<button class="btn ghost" data-s="'+esc(k)+'">'+esc(k)+'</button>').join('')+'<button class="btn ghost" id="uClear">'+I('x',16)+' Kosongkan</button></div>'+
  '<details class="help"><summary>📖 Cheat-sheet format</summary><pre>'+esc(
'1. teks soal            nomor = soal baru\nA. opsi (maks 8)        [tipesoal:pg|pgk|kategori|isian]\nKUNCI: B / A,C / 96|alt  SKOR: 2   BAHAS: ...\n* pernyataan. (B)/(S)   [labelkat:Mendukung;Tidak Mendukung]\n[bc:Judul]..[/bc]        [grup]..[/grup] bacaan bersama\n[opg:A|url]  [opt:A]..[/opt]\n[b][i][u][s][sup][sub]  [tc:merah|#ff8800]\n[lt][rt][ct][jt]  [t]judul[/t]  [hr]  [list]\n[urlg:url|480]  [audio:url]  [tabel:Judul] | a | b | [/tabel]\n\\[ = tampilkan [ literal   # komentar')+
  '</pre></details>'+
  '<textarea id="uSrc" class="input uji-src" rows="12" placeholder="Tempel soal di sini…"></textarea>'+
  '<div class="uji-status"><span class="uchip ok" id="uOk">✓ 0</span><span class="uchip err" id="uErr">✗ 0</span><span class="uchip warn" id="uWarn">⚠ 0</span><span class="mut" id="uStat"></span><button class="btn ghost" id="uMedia">'+I('image',16)+' Cek Media</button></div>'+
  '<div class="tabs"><button class="tab on" data-t="prev">'+I('eye',16)+' Pratinjau</button><button class="tab" data-t="prob">'+I('alert',16)+' Masalah</button><button class="tab" data-t="json">'+I('code',16)+' JSON</button></div>'+
  '<div id="uPrev"></div><div id="uProb" hidden></div><div id="uJson" hidden></div>'+
  '<div class="card" style="margin-top:12px"><button class="btn pri block" id="uSave" disabled>'+I('lock',16)+' Simpan ke Paket</button><p class="mut" id="uSaveNote" style="margin-top:8px"></p></div>';
  const src=$('#uSrc');let last={soal:[],errors:[],warnings:[],stats:{}};let tab='prev';
  const run=()=>{
    last=Soal.parse(src.value);
    $('#uOk').textContent='✓ '+last.soal.length;
    $('#uErr').textContent='✗ '+last.errors.length;
    $('#uWarn').textContent='⚠ '+last.warnings.length;
    $('#uStat').textContent=last.stats.total?(last.stats.total+' soal • '+last.stats.poin+' poin • '+Object.keys(last.stats.perTipe).map(k=>Soal.TYPES[k]+':'+last.stats.perTipe[k]).join(' • ')):'';
    const sv=$('#uSave');
    if(last.errors.length){sv.disabled=true;sv.innerHTML=I('lock',16)+' Perbaiki '+last.errors.length+' error dulu';$('#uSaveNote').innerHTML='<b class="tx-err">Terkunci:</b> soal harus 0 error baru bisa disimpan (aturan strict).';}
    else if(last.soal.length){sv.disabled=true;sv.innerHTML=I('check',16)+' Siap disimpan — '+last.soal.length+' soal valid';$('#uSaveNote').innerHTML='<b class="tx-ok">Lolos validasi ✓</b> Tombol simpan ke paket aktif di <b>T4</b> (butuh konteks paket). Pipeline sudah terbukti.';}
    else{sv.disabled=true;sv.innerHTML=I('lock',16)+' Simpan ke Paket';$('#uSaveNote').textContent='Belum ada soal.';}
    drawTab();
  };
  const drawTab=()=>{
    $('#uPrev').hidden=tab!=='prev';$('#uProb').hidden=tab!=='prob';$('#uJson').hidden=tab!=='json';
    $$('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    if(tab==='prev'){if(last.soal.length)QR.list($('#uPrev'),last.soal);else $('#uPrev').innerHTML='<div class="card empty">Belum ada soal valid untuk dipratinjau.</div>';}
    if(tab==='prob'){
      const item=(p,cls)=>'<div class="prob '+cls+'" data-line="'+p.line+'"><span class="ln">baris '+p.line+'</span><span>'+esc(p.msg)+'</span></div>';
      $('#uProb').innerHTML=(last.errors.length||last.warnings.length)?(last.errors.map(p=>item(p,'err')).join('')+last.warnings.map(p=>item(p,'warn')).join('')):'<div class="card okbox">'+I('check')+' Tidak ada masalah. Soal rapi & siap disimpan.</div>';
      $$('#uProb .prob').forEach(el=>el.onclick=()=>jump(+el.dataset.line));
    }
    if(tab==='json'){$('#uJson').innerHTML='<div class="card"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="jCopy">'+I('copy',16)+' Salin</button><button class="btn ghost" id="jDl">'+I('download',16)+' Unduh</button></div><pre class="json-pre mono">'+esc(JSON.stringify(last.soal,null,2))+'</pre></div>';
      $('#jCopy').onclick=()=>copyText(JSON.stringify(last.soal,null,2));
      $('#jDl').onclick=()=>download('soal-jectka.json',JSON.stringify(last.soal,null,2),'application/json');
    }
  };
  const jump=ln=>{const lines=src.value.split('\n');let pos=0;for(let i=0;i<Math.min(ln-1,lines.length);i++)pos+=lines[i].length+1;const end=pos+(lines[ln-1]||'').length;src.focus();src.setSelectionRange(pos,end);src.classList.remove('jump-hl');void src.offsetWidth;src.classList.add('jump-hl');};
  src.oninput=debounce(run,500);
  $$('.samples button[data-s]').forEach(b=>b.onclick=()=>{src.value=UJI_SAMPLES[b.dataset.s];run();});
  $('#uClear').onclick=()=>{src.value='';run();};
  $$('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;drawTab();});
  $('#uMedia').onclick=()=>{
    const urls=[];const re=/\[urlg:([^\]|]+)/g;let m;while((m=re.exec(src.value)))urls.push(m[1].trim());
    if(!urls.length)return toast('Tidak ada [urlg] untuk dicek','warn');
    let ok=0,bad=0,done=0;
    urls.forEach(u=>{const im=new Image();im.onload=()=>{ok++;fin()};im.onerror=()=>{bad++;fin()};im.src=u;});
    function fin(){done++;if(done===urls.length)toast('Media: '+ok+' ok, '+bad+' gagal',bad?'warn':'ok');}
  };
  run();
}
