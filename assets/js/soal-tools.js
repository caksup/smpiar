/* Alat bantu objek soal: blank, clean, store, validate, ringkas, toolbar */
const SoalTools=(function(){
const L='ABCDEFGH';
function blank(){return {tipe:'pg',teks:'',bacaan:null,bacaanTitle:'',grupId:'',opsi:[{k:'A',t:''},{k:'B',t:''},{k:'C',t:''},{k:'D',t:''}],pernyataan:[{t:'',k:'B'}],labelkat:['Benar','Salah'],kunci:[],jawaban:[],kiri:[],kanan:[],kunciJodoh:{},labeljodoh:null,skor:1,bahas:''}}
function clean(q){
  const c=JSON.parse(JSON.stringify(q||{}));
  c.tipe=c.tipe||'pg';c.teks=(c.teks||'').trim();c.bahas=(c.bahas||'').trim();
  c.bacaan=c.bacaan&&String(c.bacaan).trim()?String(c.bacaan).trim():null;
  c.bacaanTitle=(c.bacaanTitle||'').trim();c.grupId=(c.grupId||'').trim();
  c.opsi=(c.opsi||[]).filter(o=>o&&o.t&&String(o.t).trim()).map(o=>({k:o.k,t:String(o.t).trim()}));
  c.pernyataan=(c.pernyataan||[]).filter(p=>p&&p.t&&String(p.t).trim()).map(p=>({t:String(p.t).trim(),k:p.k}));
  c.kunci=Array.isArray(c.kunci)?c.kunci.filter(Boolean):(c.kunci&&typeof c.kunci==='object'?c.kunci:[]);
  c.jawaban=(c.jawaban||[]).map(x=>String(x).trim()).filter(Boolean);
  c.labelkat=(c.labelkat&&c.labelkat.length===2&&c.labelkat[0]&&c.labelkat[1])?c.labelkat:['Benar','Salah'];
  c.kiri=(c.kiri||[]).filter(o=>o&&o.t&&String(o.t).trim()).map(o=>({k:String(o.k),t:String(o.t).trim()}));
c.kanan=(c.kanan||[]).filter(o=>o&&o.t&&String(o.t).trim()).map(o=>({k:String(o.k),t:String(o.t).trim()}));
c.kunciJodoh=(c.kunciJodoh&&typeof c.kunciJodoh==='object')?c.kunciJodoh:{};
c.labeljodoh=(c.labeljodoh&&c.labeljodoh.length===2&&c.labeljodoh[0]&&c.labeljodoh[1])?c.labeljodoh:null;
  c.skor=+c.skor||1;
  return c;
}
function store(q){const c=clean(q);return {tipe:c.tipe,teks:c.teks,bacaan:c.bacaan,bacaanTitle:c.bacaanTitle,grupId:c.grupId,opsi:c.opsi,pernyataan:c.pernyataan,labelkat:c.labelkat,kunci:c.kunci,jawaban:c.jawaban,kiri:c.kiri,kanan:c.kanan,kunciJodoh:c.kunciJodoh,labeljodoh:c.labeljodoh,skor:c.skor,bahas:c.bahas}}
function keySummary(q){
  if(q.tipe==='pg')return (q.kunci||[])[0]||'-';
  if(q.tipe==='pgk')return (q.kunci||[]).join(', ')||'-';
  if(q.tipe==='kategori')return (q.pernyataan||[]).map(p=>p.k).join('')||'-';
                if(q.tipe==='uraian')return (q.jawaban||[]).join(' + ')||'-';
if(q.tipe==='jodoh'){const m=q.kunciJodoh||{};return (q.kiri||[]).map(o=>o.k+'-'+(m[o.k]||'?')).join('; ')||'-';}
  return (q.jawaban||[]).join(' / ')||'-';
}
function snippet(q){return String(q.teks||'').replace(/\[[^\]]*\]/g,'').replace(/\s+/g,' ').trim().slice(0,150)}
function validate(q){
  const errors=[],warnings=[];const E=m=>errors.push(m),W=m=>warnings.push(m);
  const c=clean(q);
  if(!c.teks)E('Teks soal kosong');
  if(!Soal.TYPES[c.tipe])E('Tipe soal tidak valid: '+c.tipe);
  if(!(c.skor>0))E('Skor harus angka > 0');
  const bb=(src,name)=>{if(!src)return;const r=BB.check(src);r.errors.forEach(e=>E(name+' baris '+e.line+': '+e.msg));r.warnings.forEach(w=>W(name+': '+w.msg));};
  bb(c.teks,'Teks');bb(c.bacaan,'Bacaan');bb(c.bahas,'Pembahasan');
  if(c.tipe==='pg'||c.tipe==='pgk'){
    if(c.opsi.length<2)E('Minimal 2 opsi terisi');
    if(c.opsi.length>8)E('Maksimal 8 opsi (A–H)');
    const seen={};c.opsi.forEach(o=>{if(seen[o.k])E('Opsi '+o.k+' duplikat');seen[o.k]=1;bb(o.t,'Opsi '+o.k);});
    if(c.tipe==='pg'&&c.kunci.length!==1)E('PG: kunci harus tepat 1');
    if(c.tipe==='pgk'&&c.kunci.length<1)E('PGK: minimal 1 kunci');
    if(c.tipe==='pgk'&&c.kunci.length===1)W('PGK hanya 1 kunci — pertimbangkan PG');
    c.kunci.forEach(k=>{if(!c.opsi.some(o=>o.k===k))E('Kunci '+k+' di luar opsi terisi')});
  }else if(c.tipe==='kategori'){
    if(!c.pernyataan.length)E('Kategori: minimal 1 pernyataan');
    c.pernyataan.forEach((p,i)=>{if(p.k!=='B'&&p.k!=='S')E('Pernyataan '+(i+1)+' kunci harus B/S');bb(p.t,'Pernyataan '+(i+1));});
    if(!c.labelkat[0]||!c.labelkat[1])E('Label kategori harus 2 terisi');
  }else if(c.tipe==='jodoh'){
if(c.kiri.length<2)E('Menjodohkan: minimal 2 premis');
if(c.kanan.length<2)E('Menjodohkan: minimal 2 respons');
if(c.kanan.length<c.kiri.length)E('Jumlah respons kurang dari premis');
if(c.kanan.length===c.kiri.length)W('Respons = premis (tanpa pengecoh)');
const lk=c.kiri.map(o=>o.k),rk=c.kanan.map(o=>o.k),m=c.kunciJodoh||{};
const seenL={};c.kiri.forEach(o=>{if(seenL[o.k])E('Premis '+o.k+' duplikat');seenL[o.k]=1;bb(o.t,'Premis '+o.k)});
const seenR={};c.kanan.forEach(o=>{if(seenR[o.k])E('Respons '+o.k+' duplikat');seenR[o.k]=1;bb(o.t,'Respons '+o.k)});
lk.forEach(k=>{if(!m[k])E('Premis '+k+' belum punya kunci');else if(rk.indexOf(m[k])<0)E('Kunci '+k+'-'+m[k]+' di luar respons')});
const used={};Object.keys(m).forEach(k=>{const v=m[k];if(used[v])E('Respons '+v+' dipakai ganda');used[v]=1});

  }else if(c.tipe==='uraian'){if(!c.jawaban.length)E('Uraian: minimal 1 kata kunci rubrik');}
                    else if(c.tipe==='isian'){
    if(!c.jawaban.length)E('Isian: minimal 1 jawaban diterima');
  }
  if(!c.bahas)W('Tanpa pembahasan');
  return {errors,warnings};
}
function insert(el,open,close,ph){
  if(!el)return;
  const s=el.selectionStart||0,e=el.selectionEnd||0,val=el.value,sel=val.slice(s,e)||ph||'';
  el.value=val.slice(0,s)+open+sel+(close||'')+val.slice(e);
  el.focus();const pos=s+open.length+sel.length+(close||'').length;el.setSelectionRange(pos,pos);
  el.dispatchEvent(new Event('input',{bubbles:true}));
}
function toolbar(getEl){
  const colors=Object.keys(BB.COLORS).map(c=>'<option value="'+c+'">'+c+'</option>').join('');
  const h='<div class="bbbar">'+
  '<button type="button" data-o="[b]" data-c="[/b]"><b>B</b></button>'+
  '<button type="button" data-o="[i]" data-c="[/i]"><i>I</i></button>'+
  '<button type="button" data-o="[u]" data-c="[/u]"><u>U</u></button>'+
  '<button type="button" data-o="[s]" data-c="[/s]"><s>S</s></button>'+
  '<button type="button" data-o="[sup]" data-c="[/sup]">x²</button>'+
  '<button type="button" data-o="[sub]" data-c="[/sub]">x₂</button>'+
  '<select class="mColor"><option value="">warna</option>'+colors+'</select>'+
  '<button type="button" data-o="[ct]" data-c="[/ct]">tengah</button>'+
  '<button type="button" data-o="[jt]" data-c="[/jt]">rata</button>'+
  '<button type="button" data-o="[t]" data-c="[/t]">judul</button>'+
  '<button type="button" data-tpl="list">list</button>'+
  '<button type="button" data-tpl="tabel">tabel</button>'+
  '<button type="button" data-tpl="img">gambar</button>'+
  '<button type="button" data-tpl="audio">audio</button>'+
  '<button type="button" data-o="[hr]" data-c="">hr</button></div>';
  setTimeout(()=>{
    const bar=$$('.bbbar').pop();if(!bar)return;
    bar.querySelectorAll('button[data-o]').forEach(b=>b.onclick=()=>insert(getEl(),b.dataset.o,b.dataset.c,'teks'));
    const cs=bar.querySelector('.mColor');cs.onchange=()=>{if(cs.value){insert(getEl(),'[tc:'+cs.value+']','[/tc]','teks');cs.value='';}};
    bar.querySelectorAll('button[data-tpl]').forEach(b=>b.onclick=()=>{
      const t=b.dataset.tpl;
      if(t==='list')insert(getEl(),'[list]\n- item satu\n- item dua\n[/list]','','');
      if(t==='tabel')insert(getEl(),'[tabel:Judul]\n| Kolom 1 | Kolom 2 |\n| data | data |\n[/tabel]','','');
      if(t==='img'){const u=prompt('URL gambar (http/https):');if(u&&BB.validUrl(u.trim()))insert(getEl(),'[urlg:'+u.trim()+'|480]','','');else if(u)toast('URL tidak valid','err');}
      if(t==='audio'){const u=prompt('URL audio (http/https):');if(u&&BB.validUrl(u.trim()))insert(getEl(),'[audio:'+u.trim()+']','','');else if(u)toast('URL tidak valid','err');}
    });
  },0);
  return h;
}
return {blank,clean,store,keySummary,snippet,validate,insert,toolbar,L};
})();
