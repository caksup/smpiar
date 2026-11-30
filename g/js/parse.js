/* Mode Parse: tempel banyak soal -> cek otomatis -> impor strict.
   PUX: gutter nomor baris, referensi lengkap, quick input pills, tombol ikon. */
const ParseMode={
samples:{
'PG':['1. [tipesoal:pg] Ibukota Jawa Timur adalah ...','A. Bandung','B. Semarang','C. Surabaya','D. Medan','KUNCI: C','BAHAS: Surabaya ibukota Jawa Timur.'].join('\n'),
'PGK':['1. [tipesoal:pgk] Pilih semua bilangan genap.','A. 2','B. 3','C. 4','D. 9','KUNCI: A, C','BAHAS: 2 dan 4 habis dibagi 2.'].join('\n'),
'Kategori':['1. [tipesoal:kategori] Tentukan untuk setiap pernyataan!','[labelkat:Mendukung;Tidak Mendukung]','* Semua orang ingin cepat dilayani. (B)','* Antrean hanya untuk orang tua. (S)','BAHAS: Pernyataan kedua tidak sesuai.'].join('\n'),
'Grup':['[grup]','[bc:Hobi Membaca]','Danu 219 halaman, Antok 170, Caca 287.','[/bc]','1. [tipesoal:pg] Siapa membaca paling banyak?','A. Danu','B. Antok','C. Caca','D. Sama','KUNCI: C','2. [tipesoal:isian] Total Danu + Antok = ...','KUNCI: 389 | tiga ratus delapan puluh sembilan','[/grup]'].join('\n'),
'Isian':['1. [tipesoal:isian] Hasil 12 x 8 = ...','KUNCI: 96 | sembilan puluh enam','SKOR: 2'].join('\n'),
'Uraian':['1. [tipesoal:uraian] Jelaskan keputusan wasit saat striker berada di belakang bek terakhir saat bola dioper kepadanya!','KUNCI: offside|bek terakhir|tendangan bebas tidak langsung','SKOR: 3','BAHAS: Posisi offside → tendangan bebas tidak langsung untuk tim bertahan.'].join('\n'),
                                                        'Jodoh':['1. [tipesoal:jodoh] Jodohkan jenis tembakan bola basket dengan nilai poinnya!','[labeljodoh:Kolom A (Tembakan);Kolom B (Nilai Poin)]','1. Tembakan hukuman (Free Throw)','2. Lay-up di dalam area garis tiga angka','3. Tembakan dari luar garis melengkung besar','A. 3 Poin','B. 1 Poin','C. 2 Poin','D. 0 Poin (pengecoh)','KUNCI: 1-B, 2-C, 3-A','SKOR: 3','BAHAS: Free throw 1 poin, lay-up 2 poin, tembakan tiga angka 3 poin.'].join('\n')
},
/* [kind, label, open, close, placeholder, block] ; kind t = ambil samples[open] */
quick:[
['g','[grup]','[grup]\n','[/grup]','',1],
['g','[bc:Judul]','[bc:Judul]\n','[/bc]','',1],
['g','[tipesoal:pg]','[tipesoal:pg]','','',0],
['g','[tipesoal:pgk]','[tipesoal:pgk]','','',0],
['g','[tipesoal:kategori]','[tipesoal:kategori]','','',0],
['g','[tipesoal:isian]','[tipesoal:isian]','','',0],
['g','[tipesoal:jodoh]','[tipesoal:jodoh]','','',0],
                                                          ['g','[tipesoal:uraian]','[tipesoal:uraian]','','',0],
['g','[labeljodoh]','[labeljodoh:Kolom A;Kolom B]','','',1],
['g','[labelkat]','[labelkat:Benar;Salah]','','',1],
['g','[opt:A]','[opt:A]\n','[/opt]','',1],
['g','[opg:A|url]','[opg:A|https://]','','',1],
['g','# komentar','# ','','',1],
['f','1. Soal','1. ','','',1],
['f','A. Opsi','A. ','','',1],
['f','Opsi A-D','A. \nB. \nC. \nD. ','','',1],
['f','KUNCI:','KUNCI: ','','',1],
['f','SKOR:','SKOR: 1','','',1],
['f','BAHAS:','BAHAS: ','','',1],
['f','* (B)','* ',' (B)','pernyataan',1],
['f','* (S)','* ',' (S)','pernyataan',1],
['b','[b]','[b]','[/b]','teks',0],
['b','[i]','[i]','[/i]','teks',0],
['b','[u]','[u]','[/u]','teks',0],
['b','[rtl]','[rtl]','[/rtl]','teks arab',0],
['b','[s]','[s]','[/s]','teks',0],
['b','[sup]','[sup]','[/sup]','2',0],
['b','[sub]','[sub]','[/sub]','2',0],
['b','[tc:merah]','[tc:merah]','[/tc]','teks',0],
['b','[ct]','[ct]','[/ct]','teks',0],
['b','[lt]','[lt]','[/lt]','teks',0],
['b','[rt]','[rt]','[/rt]','teks',0],
['b','[jt]','[jt]','[/jt]','teks',0],
['b','[t] Judul','[t]','[/t]','Judul',0],
['b','[hr]','[hr]','','',1],
['m','[list]','[list]\n- item satu\n- item dua\n','[/list]','',1],
['m','[tabel]','[tabel:Judul]\n| Kolom 1 | Kolom 2 |\n| data | data |\n','[/tabel]','',1],
['m','[urlg] gambar','[urlg:https://|480]','','',1],
['m','[audio]','[audio:https://]','','',1],
['t','Template PG','PG','','',1],
['t','Template PGK','PGK','','',1],
['t','Template Kategori','Kategori','','',1],
['t','Template Isian','Isian','','',1],
['t','Template Jodoh','Jodoh','','',1],
                                                            ['t','Template Uraian','Uraian','','',1],
['t','Template Grup','Grup','','',1]
],
helpHtml(){
const c=s=>'<pre class="hc">'+esc(s)+'</pre>';
const sec=(t,b)=>'<section class="hs"><h4>'+t+'</h4>'+b+'</section>';
const tbl=(head,rows)=>'<div class="tw"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
let h='';
h+=sec('1 · Alur & aturan dasar','<ul><li>Tempel teks → cek otomatis (±0,5 detik) → pratinjau → impor.</li><li><b>Error</b> mengunci tombol impor. <b>Warning</b> boleh tetap impor.</li><li>Draft tersimpan otomatis di perangkat ini, terpisah per paket.</li><li>Nomor baris di kiri editor = rujukan pesan pada tab <b>Masalah</b>. Klik pesan → kursor lompat ke baris itu.</li><li>Impor menambah soal di bawah nomor terakhir, tidak menimpa soal lama.</li></ul>');
h+=sec('2 · Anatomi satu soal',c('1. [tipesoal:pg] Teks soal ...\nA. opsi satu\nB. opsi dua\nC. opsi tiga\nD. opsi empat\nKUNCI: B\nSKOR: 1\nBAHAS: pembahasan ...')+'<ul><li>Nomor <code>1.</code> atau <code>1)</code> memulai soal baru.</li><li>Urutan aman: teks → opsi/pernyataan → KUNCI → SKOR → BAHAS.</li><li>Baris lanjutan otomatis menempel ke bagian yang sedang aktif.</li><li>Baris kosong = paragraf baru. <code>#</code> di awal baris = komentar.</li><li><code>\\[</code> menampilkan tanda <code>[</code> apa adanya.</li></ul>');
h+=sec('3 · Tipe soal & kunci',tbl(['Tipe','Tag','Kunci','Skor'],[
['Pilihan Ganda','<code>[tipesoal:pg]</code>','<code>KUNCI: B</code> (tepat 1)','benar = skor'],
['PGK MCMA','<code>[tipesoal:pgk]</code>','<code>KUNCI: A, C</code>','semua benar = skor; parsial opsional'],
['PGK Kategori','<code>[tipesoal:kategori]</code>','<code>(B)</code>/<code>(S)</code> per pernyataan, atau <code>KUNCI: B,S,B</code>','proporsional'],
['Isian Singkat','<code>[tipesoal:isian]</code>','<code>KUNCI: 96 | sembilan puluh enam</code>','cocok setelah normalisasi'],
['Menjodohkan','<code>[tipesoal:jodoh]</code>','<code>KUNCI: 1-B, 2-C, 3-A</code>','parsial opsional via toggle paket'],
                                                              ['Uraian','<code>[tipesoal:uraian]</code>','<code>KUNCI: kk1|kk2|kk3</code>','proporsional kata kunci']
])+'<p>Alias tipe: <code>bs</code>→kategori, <code>mcma</code>/<code>pgk-mcma</code>→pgk, <code>is</code>/<code>isian-singkat</code>→isian.</p>');
h+=sec('4 · Tag struktur',tbl(['Tag','Fungsi','Aturan'],[
['<code>[grup] … [/grup]</code>','Kelompok soal berbagi satu bacaan','Pembuka & penutup wajib baris sendiri; tidak boleh bersarang'],
['<code>[bc:Judul] … [/bc]</code>','Bacaan / stimulus','Wajib multi-baris. Di dalam grup = bersama; di dalam soal = khusus soal itu'],
['<code>[tipesoal:…]</code>','Memaksa tipe soal','Boleh menempel setelah nomor, atau baris sendiri sebelum nomor'],
['<code>[labelkat:A;B]</code>','Label dua kolom kategori','Tepat 2 label, dipisah <code>;</code> atau <code>|</code>'],
['<code>[opt:A] … [/opt]</code>','Opsi kompleks (tabel/gambar/teks panjang)','Wajib baris sendiri'],
['<code>[opg:A|URL]</code>','Opsi berupa gambar','URL wajib http/https']
]));
h+=sec('5 · Tag field',tbl(['Sintaks','Fungsi','Catatan'],[
['<code>A.</code> … <code>H.</code>','Opsi teks','Maksimal 8 opsi, minimal 2 terisi'],
['<code>* teks. (B)</code>','Pernyataan kategori berkunci','Boleh diawali <code>*</code> atau <code>-</code>; kunci <code>(B)</code>/<code>(S)</code> atau <code>=&gt; B</code>'],
['<code>* teks</code>','Pernyataan tanpa kunci','Hanya <code>*</code>; kunci diisi lewat <code>KUNCI:</code>'],
['<code>KUNCI:</code>','Kunci jawaban','PG 1 huruf · PGK beberapa · isian alternatif dipisah <code>|</code>'],
['<code>SKOR:</code>','Bobot soal','Angka &gt; 0; desimal boleh (<code>1.5</code> atau <code>1,5</code>)'],
['<code>BAHAS:</code> / <code>PEMBAHASAN:</code>','Pembahasan','Baris lanjutan otomatis menempel']
]));
h+=sec('6 · Opsi',c('A. teks opsi satu baris\nB. teks dengan [b]tebal[/b] dan [tc:merah]warna[/tc]\n[opg:C|https://contoh.com/gambar.png]\n[opt:D]\n[tabel]\n| x | y |\n| 1 | 2 |\n[/tabel]\n[/opt]')+'<p>Opsi kosong dibuang saat disimpan. Kunci harus menunjuk huruf opsi yang terisi.</p>');
h+=sec('7 · Pernyataan kategori',c('1. [tipesoal:kategori] Tentukan Benar/Salah!\n[labelkat:Mendukung;Tidak Mendukung]\n* Pernyataan satu. (B)\n* Pernyataan dua. (S)\n* Pernyataan tiga => B\n\n# atau kunci terpisah:\n* Pernyataan satu.\n* Pernyataan dua.\n* Pernyataan tiga.\nKUNCI: Benar-Salah-Benar')+'<p>Bila ada pernyataan tanpa kunci, jumlah token <code>KUNCI:</code> harus sama dengan jumlah pernyataan. Pemisah: koma, titik-koma, <code>|</code>, atau tanda hubung.</p>');
h+=sec('8 · Grup & bacaan bersama',c('[grup]\n[bc:Judul Bacaan]\nIsi bacaan. Boleh berisi [b]BBCode[/b], tabel, gambar.\n[/bc]\n1. [tipesoal:pg] Soal pertama berbasis bacaan ...\nA. ...\nB. ...\nKUNCI: A\n2. [tipesoal:isian] Soal kedua ...\nKUNCI: 389\n[/grup]')+'<p>Semua soal di dalam grup mewarisi bacaan yang sama. Bacaan di dalam soal menimpa bacaan grup (muncul warning).</p>');
h+=sec('9 · BBCode teks',tbl(['Kelompok','Tag'],[
['Gaya','<code>[b]</code> <code>[i]</code> <code>[u]</code> <code>[s]</code> <code>[sup]</code> <code>[sub]</code>'],
['Warna','<code>[tc:merah]</code> … <code>[/tc]</code> atau <code>[tc:#ff8800]</code>'],
['Perataan','<code>[lt]</code> kiri · <code>[rt]</code> kanan · <code>[ct]</code> tengah · <code>[jt]</code> rata penuh'],
['Arab / RTL','<code>[rtl]</code> teks kanan-ke-kiri <code>[/rtl]</code> — boleh bersarang dengan format lain'],
['Blok','<code>[t]judul[/t]</code> · <code>[hr]</code> garis · <code>[list]</code> · <code>[tabel]</code>'],
['Media','<code>[urlg:URL|480]</code> gambar · <code>[audio:URL]</code>'],
['Escape','<code>\\[</code> menampilkan <code>[</code> literal']
])+'<p>Berlaku di teks soal, bacaan, opsi, pernyataan, dan pembahasan. HTML mentah tidak dijalankan.</p>');
h+=sec('10 · Palet warna','<p>Nama tersedia: <code>merah</code> <code>jingga</code> <code>kuning</code> <code>hijau</code> <code>toska</code> <code>biru</code> <code>laut</code> <code>ungu</code> <code>magenta</code> <code>pink</code> <code>cokelat</code> <code>abu</code> <code>hitam</code> <code>putih</code>.</p><p>Boleh <code>#rgb</code> / <code>#rrggbb</code>. Warna terlalu terang atau terlalu gelap memunculkan warning kontras.</p>');
h+=sec('11 · Tabel & list',c('[tabel:Judul opsional]\n| Kolom 1 | Kolom 2 |\n| data | data |\n[/tabel]\n\n[list]\n- item satu\n- item dua\n[/list]')+'<p>Baris pertama tabel = header. Tanda <code>|</code> di tepi boleh ditulis atau tidak. Jumlah kolom dirapikan otomatis; warning hanya bila benar-benar berbeda.</p>');
h+=sec('12 · Media',c('[urlg:https://contoh.com/diagram.png|480]\n[urlg:https://contoh.com/foto.jpg|60%]\n[audio:https://contoh.com/suara.mp3]')+'<p>URL wajib <code>http</code>/<code>https</code>. Lebar gambar boleh angka piksel atau persen; tap gambar saat ujian = perbesar. Bila pengelola mengisi whitelist domain, domain di luar daftar ditolak.</p>');
h+=sec('13 · Deteksi tipe otomatis','<ul><li>Ada pernyataan <code>*</code> → <b>kategori</b>.</li><li>Ada opsi → <b>pgk</b> bila kunci lebih dari satu, selain itu <b>pg</b>.</li><li>Tanpa opsi tetapi ada <code>KUNCI:</code> → <b>isian</b>.</li><li>Tanpa semuanya → error, tambahkan <code>[tipesoal:…]</code>.</li></ul>');
h+=sec('14 · Perhitungan skor','<ul><li><b>PG</b>: benar = skor penuh, salah = 0.</li><li><b>PGK</b>: semua kunci terpilih dan tidak ada salah = skor penuh. Bila opsi parsial aktif di paket: maks(0, (benar − salah) / jumlah kunci) × skor.</li><li><b>Kategori</b>: (pernyataan benar / total pernyataan) × skor.</li><li><b>Isian</b>: dibandingkan setelah normalisasi — huruf kecil, spasi ganda dirapikan, <code>1.000</code> = <code>1000</code>, <code>0,5</code> = <code>0.5</code>.</li></ul>');
h+=sec('15 · Error vs Warning',tbl(['Error (impor terkunci)','Warning (boleh impor)'],[
['Teks soal kosong','Tanpa pembahasan'],
['Tipe tidak dikenal','Bacaan panjang tanpa grup'],
['SKOR kurang atau sama dengan 0','PGK hanya satu kunci'],
['Opsi kurang dari 2 / lebih dari 8 / duplikat','Kolom tabel tidak konsisten'],
['PG kunci bukan tepat 1','Warna kontras rendah'],
['PGK kunci kosong / kunci di luar opsi','Penutupan tag tidak rapi'],
['Kategori: pernyataan tanpa kunci / jumlah kunci tidak cocok','Nomor soal diurutkan ulang'],
['Isian tanpa kunci','Baris tidak dikenal diabaikan'],
['Tag tidak dikenal / belum ditutup / URL salah','Grup tanpa bacaan']
]));
h+=sec('16 · Contoh lengkap',c('# SATU PAKET CAMPURAN\n[grup]\n[bc:Hobi Membaca]\nDanu membaca [b]219[/b] halaman, Antok [b]170[/b], Caca [b]287[/b].\n[tabel:Ringkasan]\n| Nama | Halaman |\n| Danu | 219 |\n| Antok | 170 |\n| Caca | 287 |\n[/tabel]\n[/bc]\n\n1. [tipesoal:pg] Siapa membaca paling banyak?\nA. Danu\nB. Antok\nC. Caca\nD. Sama banyak\nKUNCI: C\nBAHAS: 287 lebih besar dari 219 dan 170.\n\n2. [tipesoal:kategori] Tentukan Mendukung/Tidak!\n[labelkat:Mendukung;Tidak Mendukung]\n* Antok membaca lebih sedikit dari Danu. (B)\n* Caca membaca kurang dari 200 halaman. (S)\n[/grup]\n\n3. [tipesoal:pgk] Pilih semua bilangan genap.\nA. 2\nB. 3\nC. 4\nD. 9\nKUNCI: A, C\nSKOR: 2\n\n4. [tipesoal:isian] Hasil dari 12 x 8 = ...\nKUNCI: 96 | sembilan puluh enam\nSKOR: 2'));
h+=sec('17 · Tips & jebakan','<ul><li>Satu soal = satu blok; pisahkan dengan baris kosong agar mudah dibaca.</li><li><code>[bc]</code>, <code>[grup]</code>, <code>[opt]</code> wajib multi-baris. Menulis <code>[bc:Judul] isi [/bc]</code> dalam satu baris menyebabkan error belum ditutup.</li><li>Gunakan pills <b>Quick Input</b> di atas editor untuk menyisipkan format di posisi kursor.</li><li>Tombol contoh di atas mengisi editor dengan kerangka yang sudah valid.</li><li>Setelah impor, cek tab <b>Soal</b> untuk urutan, lalu <b>Pratinjau</b> sebelum rilis.</li></ul>');
return h;
},
render(box){
const E=Editor,key='je_parse_'+(E.pid||'new');
let last={soal:[],errors:[],warnings:[],stats:{}};
let qk='';
const qPills=this.quick.map((r,i)=>{
const sep=(r[0]!==qk&&i>0)?'<span class="qi-sep"></span>':'';qk=r[0];
const cls=r[0]==='t'?'qi-pill tpl':(r[0]==='g'?'qi-pill grp':'qi-pill');
return sep+'<button type="button" class="'+cls+'" data-q="'+i+'" title="'+esc(r[1])+'">'+esc(r[1])+'</button>';
}).join('');
box.innerHTML='<div class="card"><div class="row spread"><h3>'+I('upload')+' Parse Teks → Soal</h3><span class="draft-badge" id="pDraft">'+I('save',14)+' draft lokal</span></div>'+
'<div class="samples" id="pSamples">'+Object.keys(this.samples).map(k=>'<button type="button" class="btn ghost" data-s="'+esc(k)+'">'+k+'</button>').join('')+'</div>'+
'<details class="help help-full"><summary>📖 Format & Referensi Lengkap</summary><div class="help-body">'+this.helpHtml()+'</div></details>'+
'<div class="qi-wrap"><div class="qi-lbl">'+I('code',13)+' Quick Input — geser mendatar, klik untuk sisip di kursor</div><div class="qi-strip" id="qiStrip">'+qPills+'</div></div>'+
'<div class="live-src parse-src"><pre class="gutter" id="pGut"></pre><textarea id="pText" class="input mono" rows="12" spellcheck="false" placeholder="Tempel soal di sini… cek otomatis berjalan."></textarea></div>'+
'<div class="uji-status"><span class="uchip ok" id="pOk">✓ 0</span><span class="uchip err" id="pErr">✗ 0</span><span class="uchip warn" id="pWarn">⚠ 0</span><span class="mut" id="pStat"></span></div>'+
'<div class="tabs" id="pTabs"><button type="button" class="tab on" data-t="prev">Pratinjau</button><button type="button" class="tab" data-t="prob">Masalah</button></div>'+
'<div id="pPrev"></div><div id="pProb" hidden></div>'+
'<div class="live-status"><span id="pGate" class="mut"></span><button type="button" class="btn pri icon-only" id="pImport" disabled title="Impor Soal" aria-label="Impor Soal">'+I('save')+'</button><button type="button" class="btn ghost icon-only" id="pClearDraft" title="Hapus Draft" aria-label="Hapus Draft">'+I('trash',16)+'</button></div></div>';
const src=$('#pText'),gut=$('#pGut');
src.value=localStorage.getItem(key)||this.samples['PG'];
let tab='prev',gutN=0,gutCur=0;
const updGut=()=>{
if(!document.body.contains(src)||!document.body.contains(gut))return;
const n=src.value.split('\n').length;
if(n!==gutN){let h='';for(let i=1;i<=n;i++)h+='<span>'+i+'</span>';gut.innerHTML=h;gutN=n;gutCur=0}
const cur=src.value.slice(0,src.selectionStart||0).split('\n').length;
if(cur!==gutCur){const sp=gut.children;if(sp[gutCur-1])sp[gutCur-1].classList.remove('cur');if(sp[cur-1])sp[cur-1].classList.add('cur');gutCur=cur}
gut.scrollTop=src.scrollTop;
};
const jump=ln=>{
const lines=src.value.split('\n');let pos=0;
for(let i=0;i<ln-1&&i<lines.length;i++)pos+=lines[i].length+1;
src.focus();src.setSelectionRange(pos,pos+(lines[ln-1]||'').length);
const lh=parseFloat(getComputedStyle(src).lineHeight)||20.8;
src.scrollTop=Math.max(0,(ln-3)*lh);updGut();
};
const run=()=>{
if(!document.body.contains(src))return;/*__puxGuard*/
localStorage.setItem(key,src.value);
last=Soal.parse(src.value);
$('#pOk').textContent='✓ '+last.soal.length;$('#pErr').textContent='✗ '+last.errors.length;$('#pWarn').textContent='⚠ '+last.warnings.length;
$('#pStat').textContent=last.stats.total?(last.stats.total+' soal • '+last.stats.poin+' poin'):'';
const gate=$('#pGate'),imp=$('#pImport');
if(last.errors.length){imp.disabled=true;gate.innerHTML='<b class="tx-err">Terkunci:</b> '+last.errors.length+' error'}
else if(last.soal.length){imp.disabled=false;gate.innerHTML='<b class="tx-ok">Lolos ✓</b> '+last.soal.length+' soal siap diimpor'}
else{imp.disabled=true;gate.textContent='Belum ada soal'}
draw();
};
const runDeb=debounce(run,500);
const draw=()=>{
if(!document.body.contains(src))return;
const _pv=$('#pPrev'),_pb=$('#pProb');if(!_pv||!_pb)return;
_pv.hidden=tab!=='prev';_pb.hidden=tab!=='prob';
$$('#pTabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
if(tab==='prev'){if(last.soal.length)QR.list($('#pPrev'),last.soal);else $('#pPrev').innerHTML='<div class="card empty">Belum ada soal valid.</div>'}
else{
const item=(p,cls)=>'<div class="prob '+cls+'" data-line="'+p.line+'"><span class="ln">baris '+p.line+'</span><span>'+esc(p.msg)+'</span></div>';
$('#pProb').innerHTML=(last.errors.length||last.warnings.length)?last.errors.map(p=>item(p,'err')).join('')+last.warnings.map(p=>item(p,'warn')).join(''):'<div class="card okbox">'+I('check')+' Tidak ada masalah.</div>';
$$('#pProb .prob').forEach(el=>el.onclick=()=>jump(+el.dataset.line));
}
};
const qi=row=>{
let open=row[2],close=row[3]||'',ph=row[4]||'';const block=row[5];
if(row[0]==='t'){open=ParseMode.samples[open]||'';close='';ph=''}
const s=src.selectionStart||0,e=src.selectionEnd||0,val=src.value,sel=val.slice(s,e),body=sel||ph;
let lead='',trail='';
if(block){if(s>0&&val.charAt(s-1)!=='\n')lead='\n';if(e<val.length&&val.charAt(e)!=='\n')trail='\n'}
src.value=val.slice(0,s)+lead+open+body+close+trail+val.slice(e);
const caret=s+lead.length+open.length+body.length;
src.focus();
if(!sel&&ph)src.setSelectionRange(caret-body.length,caret);else src.setSelectionRange(caret,caret);
updGut();run();
};
$$('#qiStrip .qi-pill').forEach(b=>b.onclick=()=>qi(ParseMode.quick[+b.dataset.q]));
src.addEventListener('input',()=>{updGut();runDeb()});
src.addEventListener('keyup',updGut);
src.addEventListener('click',updGut);
src.addEventListener('scroll',()=>{gut.scrollTop=src.scrollTop});
$$('#pSamples button').forEach(b=>b.onclick=()=>{src.value=ParseMode.samples[b.dataset.s];src.setSelectionRange(0,0);updGut();run()});
$$('#pTabs .tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
$('#pClearDraft').onclick=async()=>{if(await confirmBox('Hapus draft parse lokal?','Hapus',{title:'Hapus Draft',icon:'trash',danger:true})){localStorage.removeItem(key);src.value='';updGut();run()}};
$('#pImport').onclick=async()=>{
if(last.errors.length||!last.soal.length)return;
const __pb=$('#pImport');if(__pb.dataset._busy)return;setBusy(__pb,true,'Mengimpor…');
try{
const base=E.soal.length,col=db.collection('paket').doc(E.pid).collection('soal');
for(let i=0;i<last.soal.length;i+=400){
const batch=db.batch();
last.soal.slice(i,i+400).forEach((q,j)=>{const data=SoalTools.store(q);batch.set(col.doc(),{...data,no:base+i+j+1,createdAt:Date.now(),updatedAt:Date.now()})});
await batch.commit();
}
await E.syncCount();await E.reloadSoal();
localStorage.removeItem(key);toast(last.soal.length+' soal diimpor ✓');E.tab='soal';E.render();
}catch(err){toast(err.message||'Impor gagal','err');setBusy(__pb,false)}
};
updGut();run();
}
};
