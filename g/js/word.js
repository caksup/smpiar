/* Mode Paste from Word (PfW): tempel kaya dari Ms. Word -> konversi cerdas -> pipeline Soal.parse -> impor strict.
Konversi: bold/italic/underline/strike/sup/sub/warna -> BBCode; tabel -> [tabel]; list -> nomor/huruf/pernyataan/[list];
deteksi pintar: nomor soal, opsi A-H, KUNCI/, PEMBAHASAN/, bullet jadi opsi atau pernyataan kategori.
Gambar embedded Word DITOLAK (warning hosting). */
const WordConv=(function(){
function cleanText(s){return String(s==null?'':s).replace(/\u00a0/g,' ').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[ \t]+/g,' ')}
var NAMED={red:'merah',blue:'biru',green:'hijau',yellow:'kuning',purple:'ungu',magenta:'magenta',pink:'pink',orange:'jingga',black:'hitam',white:'putih',gray:'abu',grey:'abu',brown:'cokelat',teal:'toska',cyan:'laut'};
function rgb2hex(m){var h=function(x){var s=(+x).toString(16);return s.length<2?'0'+s:s};return '#'+h(m[1])+h(m[2])+h(m[3])}
function colorOf(el){var st=(el.getAttribute&&el.getAttribute('style'))||'';var m=st.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);var v=m?m[1].trim():'';if(!v&&el.getAttribute)v=(el.getAttribute('color')||'').trim();if(!v)return '';v=v.toLowerCase();if(/^#[0-9a-f]{3}$/.test(v))return '#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];if(/^#[0-9a-f]{6}$/.test(v))return v;m=v.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);if(m)return rgb2hex(m);if(NAMED[v])return NAMED[v];return ''}
function wrap(o,c,inner){if(!inner||!inner.trim())return '';return o+inner+c}
function inline(node,st){
if(node.nodeType===3)return cleanText(node.nodeValue);
if(node.nodeType!==1)return '';
var tag=(node.tagName||'').toLowerCase();
if(tag==='br')return '\n';
if(tag==='img'){st.images++;return ''}
if(tag==='script'||tag==='style')return '';
var inner='';for(var i=0;i<node.childNodes.length;i++)inner+=inline(node.childNodes[i],st);
if(tag==='b'||tag==='strong')return wrap('[b]','[/b]',inner);
if(tag==='i'||tag==='em')return wrap('[i]','[/i]',inner);
if(tag==='u'||tag==='ins')return wrap('[u]','[/u]',inner);
if(tag==='s'||tag==='strike'||tag==='del')return wrap('[s]','[/s]',inner);
if(tag==='sup')return wrap('[sup]','[/sup]',inner);
if(tag==='sub')return wrap('[sub]','[/sub]',inner);
if(tag==='span'||tag==='font'){var c=colorOf(node);return c?wrap('[tc:'+c+']','[/tc]',inner):inner}
return inner;
}
var BLOCK={p:1,div:1,h1:1,h2:1,h3:1,h4:1,h5:1,h6:1,blockquote:1,pre:1,section:1,article:1};
function tableLines(tbl,st){var rows=[];var trs=tbl.querySelectorAll('tr');for(var i=0;i<trs.length;i++){var cells=[];for(var j=0;j<trs[i].children.length;j++)cells.push(inline(trs[i].children[j],st).trim());rows.push(cells)}var out=['[tabel]'];for(var k=0;k<rows.length;k++)out.push('| '+rows[k].join(' | ')+' |');out.push('[/tabel]');return out}
function listLines(list,lines,st){var items=[];for(var i=0;i<list.children.length;i++){var li=list.children[i];if((li.tagName||'').toLowerCase()==='li')items.push(inline(li,st).trim())}items=items.filter(function(t){return t});if(!items.length)return;var ordered=(list.tagName||'').toLowerCase()==='ol';var hasMarker=items.some(function(t){return /^(\d{1,3}[.)]|[A-Ha-h][.)])\s/.test(t)});if(hasMarker){items.forEach(function(t){lines.push(t)});return}if(ordered){var asOpts=st.inQ&&!st.lettered&&items.every(function(t){return t.length<80});if(asOpts){items.forEach(function(t,i){lines.push(String.fromCharCode(65+i)+'. '+t)});st.lettered=true}else{items.forEach(function(t){lines.push((st.qn++)+'. '+t)});st.inQ=true;st.lettered=false}return}items.forEach(function(t){lines.push('- '+t)})}
function blocks(node,lines,st){for(var i=0;i<node.childNodes.length;i++){var ch=node.childNodes[i];if(ch.nodeType===3){var t=cleanText(ch.nodeValue).trim();if(t)lines.push(t);continue}if(ch.nodeType!==1)continue;var tag=(ch.tagName||'').toLowerCase();if(tag==='table'){lines.push(tableLines(ch,st));continue}if(tag==='ul'||tag==='ol'){listLines(ch,lines,st);continue}if(tag==='img'){st.images++;continue}if(tag==='br')continue;if(BLOCK[tag]){var s=inline(ch,st).trim();if(s)lines.push(s);continue}var s2=inline(ch,st).trim();if(s2)lines.push(s2)}}
function classify(lines){var out=[];var buf=[];var inQ=false,lettered=false;
function flush(){if(!buf.length)return;var stmt=buf.every(function(t){return /(\((B|S)\)|=>\s*[BSbs])\s*$/.test(t)});if(stmt){buf.forEach(function(t){out.push('* '+t)})}else if(inQ&&!lettered){buf.forEach(function(t,i){out.push(String.fromCharCode(65+i)+'. '+t)});lettered=true}else{out.push('[list]');buf.forEach(function(t){out.push('- '+t)});out.push('[/list]')}buf=[]}
for(var i=0;i<lines.length;i++){var raw=lines[i];if(Object.prototype.toString.call(raw)==='[object Array]'){flush();for(var k=0;k<raw.length;k++)out.push(raw[k]);continue}var t=String(raw).trim();if(!t)continue;var m;
if((m=t.match(/^(\d{1,3})[.)]\s+(.*)$/))){flush();inQ=true;lettered=false;out.push(m[1]+'. '+m[2]);continue}
if((m=t.match(/^([A-Ha-h])[.)]\s+(.*)$/))){flush();lettered=true;out.push(m[1].toUpperCase()+'. '+m[2]);continue}
if((m=t.match(/^(?:kunci(?:\s+jawaban)?|jawaban(?:\s*benar)?|answer)\s*[:.)]\s*(.*)$/i))){flush();out.push('KUNCI: '+m[1]);continue}
if((m=t.match(/^(?:pembahasan|bahas|penyelesaian|discussion)\s*[:.)]\s*(.*)$/i))){flush();out.push('BAHAS: '+m[1]);continue}
if((m=t.match(/^[-\u2022*]\s+(.*)$/))){buf.push(m[1]);continue}
flush();out.push(t)}
flush();return out.join('\n')}
function fromHtml(html){var st={images:0,qn:1,inQ:false,lettered:false};var doc=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');var lines=[];blocks(doc.body,lines,st);return {text:classify(lines),images:st.images}}
function fromText(txt){var ls=String(txt||'').replace(/\r/g,'').split('\n');var lines=[];for(var i=0;i<ls.length;i++){var t=cleanText(ls[i]);if(t.trim())lines.push(t)}return {text:classify(lines),images:0}}
return {fromHtml:fromHtml,fromText:fromText};
})();
function wordHelp(){
      var ex='1. Ibukota Jawa Timur adalah ...\nA. Bandung\nB. Semarang\nC. Surabaya\nD. Medan\nKUNCI: C\nBAHAS: Surabaya adalah ibukota Jawa Timur.\n\n2. [tipesoal:kategori] Tentukan Benar/Salah!\n* Surabaya berada di Pulau Jawa. (B)\n* Semarang berada di Jawa Timur. (S)\nKUNCI: B,S\n\n3. [tipesoal:isian] Hasil dari 12 x 8 = ...\nKUNCI: 96 | sembilan puluh enam\nSKOR: 2';
      return '<details class="help help-full" style="margin:8px 0"><summary>📖 Format Word Lengkap & Contoh (klik untuk buka/tutup)</summary><div class="help-body">'
      +'<section class="hs"><h4>1 · Cara pakai</h4><ul><li>Salin soal di Ms. Word (Ctrl+C), klik kotak putus-putus, lalu Ctrl+V.</li><li>Tebal, miring, warna, tabel, dan penomoran Word dikonversi otomatis; hasil muncul di sumber bawah dan boleh diedit manual.</li><li>Gambar di dalam Word dilewati (ada peringatan) — upload dulu ke hosting, lalu sisipkan <code>[urlg:URL|480]</code> pada sumber.</li><li>Error mengunci tombol impor; perbaiki lewat tab Masalah.</li></ul></section>'
      +'<section class="hs"><h4>2 · Struktur soal yang dideteksi</h4><div class="tw"><table><thead><tr><th>Bagian</th><th>Penulisan di Word</th></tr></thead><tbody>'
      +'<tr><td>Nomor soal</td><td><code>1. teks</code> atau <code>1) teks</code> (penomoran otomatis Word juga terbaca)</td></tr>'
      +'<tr><td>Opsi</td><td><code>A. teks</code> s/d <code>H. teks</code>; bullet tanpa huruf yang menyusul soal diubah otomatis jadi A, B, C, …</td></tr>'
      +'<tr><td>Kunci</td><td><code>KUNCI: B</code> · <code>Kunci Jawaban: B</code> · <code>Jawaban: B</code> (PGK: <code>KUNCI: A, C</code>)</td></tr>'
      +'<tr><td>Pembahasan</td><td><code>BAHAS: teks</code> · <code>Pembahasan: teks</code></td></tr>'
      +'<tr><td>Skor</td><td><code>SKOR: 2</code> (opsional, bawaan 1)</td></tr>'
      +'<tr><td>Isian singkat</td><td>tanpa opsi, <code>KUNCI: jawaban1 | jawaban2</code></td></tr>'
      +'</tbody></table></div></section>'
      +'<section class="hs"><h4>3 · Soal kategori Benar/Salah</h4><ul><li>Pernyataan: <code>* pernyataan (B)</code> atau <code>* pernyataan (S)</code> (bullet Word berakhiran (B)/(S) terbaca otomatis).</li><li>Label kolom: <code>[labelkat:Label1;Label2]</code> (opsional).</li><li>Alternatif kunci: <code>KUNCI: B,S,B</code> sesuai urutan pernyataan.</li></ul></section>'
      +'<section class="hs"><h4>4 · Format Word yang dikonversi</h4><div class="tw"><table><thead><tr><th>Di Word</th><th>Menjadi</th></tr></thead><tbody>'
      +'<tr><td>Tebal / Miring / Garis bawah / Coret</td><td><code>[b]</code> <code>[i]</code> <code>[u]</code> <code>[s]</code></td></tr>'
      +'<tr><td>Superscript / Subscript</td><td><code>[sup]</code> <code>[sub]</code></td></tr>'
      +'<tr><td>Warna font</td><td><code>[tc:merah]</code> … atau <code>[tc:#ff8800]</code></td></tr>'
      +'<tr><td>Tabel</td><td><code>[tabel]</code> dengan baris <code>| sel | sel |</code></td></tr>'
      +'<tr><td>Numbered list</td><td>nomor soal (atau opsi bila menyusul soal dan butirnya pendek)</td></tr>'
      +'<tr><td>Bullet list</td><td>opsi otomatis / pernyataan kategori / <code>[list]</code></td></tr>'
      +'<tr><td>Gambar embedded</td><td>dilewati + peringatan; pakai <code>[urlg:URL|480]</code></td></tr>'
      +'</tbody></table></div></section>'
      +'<section class="hs"><h4>5 · Tag tambahan (boleh diketik manual di sumber)</h4><ul><li><code>[tipesoal:pg|pgk|kategori|isian]</code> memaksa tipe soal.</li><li><code>[grup]</code> + <code>[bc:Judul] … [/bc] … [/grup]</code> untuk bacaan bersama beberapa soal.</li><li><code>[rtl] … [/rtl]</code> untuk teks Bahasa Arab (kanan-ke-kiri).</li><li><code>[opt:A] … [/opt]</code> opsi kompleks; <code>[opg:A|URL]</code> opsi gambar.</li><li><code># komentar</code> di awal baris diabaikan parser.</li></ul></section>'
      +'<section class="hs"><h4>6 · Contoh lengkap</h4><pre class="hc">'+ex+'</pre></section>'
      +'</div></details>';
      }
      const WordMode={
render(box){
const E=Editor,key='je_word_'+(E.pid||'new');
let last={soal:[],errors:[],warnings:[],stats:{}};
box.innerHTML='<div class="card"><div class="row spread"><h3>'+I('copy')+' Paste dari Ms. Word</h3><span class="draft-badge" id="wDraft">'+I('save',14)+' draft lokal</span></div>'+
'<p class="mut" style="margin:2px 0 8px">Klik kotak di bawah, lalu tekan <b>Ctrl+V</b> dari Ms. Word. Tebal/miring/warna/tabel/nomor dikonversi otomatis; soal, opsi, kunci, dan pembahasan dideteksi pintar.</p>'+wordHelp()+
'<div class="word-zone" id="wZone" contenteditable="true" data-ph="Tempel (paste) konten Word di sini…"></div>'+
'<div id="wImgWarn"></div>'+
'<div class="row" style="margin:8px 0"><button type="button" class="btn ghost" id="wConv">'+I('refresh',16)+' Konversi Isi Kotak</button><button type="button" class="btn ghost" id="wClearZone">'+I('trash',16)+' Kosongkan Kotak</button><button type="button" class="btn ghost" id="wSample">'+I('info',16)+' Contoh</button></div>'+
'<div class="live-src parse-src"><pre class="gutter" id="wGut"></pre><textarea id="wSrc" class="input mono" rows="12" spellcheck="false" placeholder="Hasil konversi muncul di sini — boleh diedit manual."></textarea></div>'+
'<div class="uji-status"><span class="uchip ok" id="wOk">✓ 0</span><span class="uchip err" id="wErr">✗ 0</span><span class="uchip warn" id="wWarn">⚠ 0</span><span class="mut" id="wStat"></span></div>'+
'<div class="tabs" id="wTabs"><button type="button" class="tab on" data-t="prev">Pratinjau</button><button type="button" class="tab" data-t="prob">Masalah</button></div>'+
'<div id="wPrev"></div><div id="wProb" hidden></div>'+
'<div class="live-status"><span id="wGate" class="mut"></span><button type="button" class="btn pri icon-only" id="wImport" disabled title="Impor Soal" aria-label="Impor Soal">'+I('save')+'</button><button type="button" class="btn ghost icon-only" id="wClearDraft" title="Hapus Draft" aria-label="Hapus Draft">'+I('trash',16)+'</button></div></div>';
const zone=$('#wZone'),src=$('#wSrc'),gut=$('#wGut');
src.value=localStorage.getItem(key)||'';
let tab='prev',gutN=0,gutCur=0;
const updGut=()=>{if(!document.body.contains(src)||!document.body.contains(gut))return;const n=src.value.split('\n').length;if(n!==gutN){let h='';for(let i=1;i<=n;i++)h+='<span>'+i+'</span>';gut.innerHTML=h;gutN=n;gutCur=0}const cur=src.value.slice(0,src.selectionStart||0).split('\n').length;if(cur!==gutCur){const sp=gut.children;if(sp[gutCur-1])sp[gutCur-1].classList.remove('cur');if(sp[cur-1])sp[cur-1].classList.add('cur');gutCur=cur}gut.scrollTop=src.scrollTop};
const run=()=>{if(!document.body.contains(src))return;localStorage.setItem(key,src.value);last=Soal.parse(src.value);$('#wOk').textContent='✓ '+last.soal.length;$('#wErr').textContent='✗ '+last.errors.length;$('#wWarn').textContent='⚠ '+last.warnings.length;$('#wStat').textContent=last.stats.total?(last.stats.total+' soal • '+last.stats.poin+' poin'):'';const gate=$('#wGate'),imp=$('#wImport');if(last.errors.length){imp.disabled=true;gate.innerHTML='<b class="tx-err">Terkunci: </b>'+last.errors.length+' error'}else if(last.soal.length){imp.disabled=false;gate.innerHTML='<b class="tx-ok">Lolos ✓</b> '+last.soal.length+' soal siap diimpor'}else{imp.disabled=true;gate.textContent='Belum ada soal'}draw()};
const runDeb=debounce(run,500);
const draw=()=>{if(!document.body.contains(src))return;const pv=$('#wPrev'),pb=$('#wProb');if(!pv||!pb)return;pv.hidden=tab!=='prev';pb.hidden=tab!=='prob';$$('#wTabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));if(tab==='prev'){if(last.soal.length)QR.list($('#wPrev'),last.soal);else $('#wPrev').innerHTML='<div class="card empty">Belum ada soal valid.</div>'}else{const item=(p,cls)=>'<div class="prob '+cls+'" data-line="'+p.line+'"><span class="ln">baris '+p.line+'</span><span>'+esc(p.msg)+'</span></div>';$('#wProb').innerHTML=(last.errors.length||last.warnings.length)?last.errors.map(p=>item(p,'err')).join('')+last.warnings.map(p=>item(p,'warn')).join(''):'<div class="card okbox">'+I('check')+' Tidak ada masalah.</div>';const probs=$$('#wProb .prob');probs.forEach(el=>{el.onclick=()=>{const ln=+el.dataset.line;const lines=src.value.split('\n');let pos=0;for(let i=0;i<ln-1&&i<lines.length;i++)pos+=lines[i].length+1;src.focus();src.setSelectionRange(pos,pos+(lines[ln-1]||'').length)}})}};
const applyConv=res=>{src.value=res.text;const w=$('#wImgWarn');if(w)w.innerHTML=res.images?'<div class="card" style="background:var(--warnbg);margin-top:8px"><b>'+I('alert',16)+' '+res.images+' gambar embedded Word dilewati.</b><div class="mut">Upload gambar ke hosting, lalu sisipkan lewat <code>[urlg:URL|480]</code> pada sumber di bawah.</div></div>':'';updGut();run()};
zone.addEventListener('paste',e=>{e.preventDefault();const dt=e.clipboardData||window.clipboardData;const html=dt?dt.getData('text/html'):'';const txt=dt?dt.getData('text/plain'):'';const res=html?WordConv.fromHtml(html):WordConv.fromText(txt||zone.innerText);zone.innerHTML='';applyConv(res)});
const bConv=$('#wConv');if(bConv)bConv.onclick=()=>{const html=zone.innerHTML;const res=html&&html.trim()?WordConv.fromHtml(html):WordConv.fromText(zone.innerText);applyConv(res)};
const bCz=$('#wClearZone');if(bCz)bCz.onclick=()=>{zone.innerHTML=''};
const bSm=$('#wSample');if(bSm)bSm.onclick=()=>{zone.innerHTML='<p><b>1.</b> Ibukota Jawa Timur adalah ...</p><p>A. Bandung</p><p>B. Semarang</p><p>C. Surabaya</p><p>D. Medan</p><p>Kunci Jawaban: C</p><p>Pembahasan: Surabaya adalah ibukota Jawa Timur.</p>';applyConv(WordConv.fromHtml(zone.innerHTML))};
src.addEventListener('input',()=>{updGut();runDeb()});
src.addEventListener('keyup',updGut);src.addEventListener('click',updGut);src.addEventListener('scroll',()=>{gut.scrollTop=src.scrollTop});
$$('#wTabs .tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
const bCd=$('#wClearDraft');if(bCd)bCd.onclick=async()=>{if(await confirmBox('Hapus draft Paste Word lokal?','Hapus',{title:'Hapus Draft',icon:'trash',danger:true})){localStorage.removeItem(key);src.value='';updGut();run()}};
const bImp=$('#wImport');if(bImp)bImp.onclick=async()=>{if(last.errors.length||!last.soal.length)return;if(bImp.dataset._busy)return;setBusy(bImp,true,'Mengimpor…');try{const base=E.soal.length,col=db.collection('paket').doc(E.pid).collection('soal');for(let i=0;i<last.soal.length;i+=400){const batch=db.batch();last.soal.slice(i,i+400).forEach((q,j)=>{const data=SoalTools.store(q);batch.set(col.doc(),{...data,no:base+i+j+1,createdAt:Date.now(),updatedAt:Date.now()})});await batch.commit()}await E.syncCount();await E.reloadSoal();localStorage.removeItem(key);toast(last.soal.length+' soal diimpor ✓');E.tab='soal';E.render()}catch(err){toast(err.message||'Impor gagal','err');setBusy(bImp,false)}};
updGut();run();
}
};
