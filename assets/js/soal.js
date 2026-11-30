/* Parser soal + validator strict. U1: normalisasi angka & kunci kategori tanpa spasi. */
const Soal=(function(){
const TYPES={pg:'Pilihan Ganda',pgk:'PGK MCMA',kategori:'PGK Kategori',isian:'Isian Singkat',jodoh:'Menjodohkan',uraian:'Uraian'};
const ALIAS={bs:'kategori',mcma:'pgk',kateg:'kategori','pgk-mcma':'pgk','isian-singkat':'isian',is:'isian',menjodohkan:'jodoh',match:'jodoh',jodoh:'jodoh',essay:'uraian',esai:'uraian',uraian:'uraian'};
const normType=t=>{t=(t||'').toLowerCase().trim();return ALIAS[t]||t};
function norm(s){
  let v=String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
  if(/^-?[\d.,]+$/.test(v)){
    const hasComma=v.includes(','),hasDot=v.includes('.');
    if(hasComma&&hasDot)v=v.replace(/\./g,'').replace(',','.');
    else if(hasComma)v=v.replace(',', '.');
    else if(hasDot){const p=v.split('.');if(p.length>2||p[p.length-1].length===3)v=p.join('');}
    if(v.includes('.'))v=v.replace(/0+$/,'').replace(/\.$/,'');
  }
  return v;
}
function katTokens(raw,lab,n){
  let toks=String(raw).split(/[,;|]/).map(x=>x.trim()).filter(Boolean);
  if(toks.length===1&&n>1)toks=toks[0].split(/\s*-\s*/).map(x=>x.trim()).filter(Boolean);
  if(toks.length!==n){
    const joined=String(raw).replace(/\s*-\s*/g,'-');
    const l1=(lab[0]||'').toLowerCase(),l2=(lab[1]||'').toLowerCase();
    if(l1&&l2){const re=new RegExp('('+l1.replace(/[.*+?^()|[\]{}$\\]/g,'\\$&')+'|'+l2.replace(/[.*+?^()|[\]{}$\\]/g,'\\$&')+')','gi');
      const m=joined.match(re);if(m&&m.length===n)toks=m;}
  }
  return toks;
}
function score(q,ans,parsial){
  const max=q.skor||1;let s=0;
  if(q.tipe==='pg'){if(ans&&ans===q.kunci[0])s=max}
  else if(q.tipe==='pgk'){const a=Array.isArray(ans)?ans:[];const hit=a.filter(k=>q.kunci.includes(k)).length,miss=a.filter(k=>!q.kunci.includes(k)).length;
    if(hit===q.kunci.length&&miss===0)s=max;else if(parsial)s=Math.max(0,(hit-miss)/q.kunci.length)*max;}
  else if(q.tipe==='kategori'){const a=ans||{};const n=q.pernyataan.length;const ok=q.pernyataan.filter((p,i)=>a[i]===p.k).length;s=n?ok/n*max:0;}
  else if(q.tipe==='isian'){const v=norm(ans);if(v&&q.jawaban.some(j=>norm(j)===v))s=max}
else if(q.tipe==='uraian'){const nv=norm(ans);const ks=q.jawaban||[];const hit=ks.filter(k=>nv.includes(norm(k))).length;s=ks.length?hit/ks.length*max:0;}
else if(q.tipe==='jodoh'){const a=(ans&&typeof ans==='object')?ans:{};const kr=q.kiri||[],kn=q.kunci||{};const n=kr.length;const okc=kr.filter(p=>a[p.k]&&a[p.k]===kn[p.k]).length;if(n){if(okc===n)s=max;else if(parsial)s=okc/n*max}}
  return {s:Math.round(s*1000)/1000,max,full:s>=max-1e-9};
}
function mapKat(tok,lab){const t=(tok||'').trim().toLowerCase();const l1=(lab[0]||'Benar').toLowerCase(),l2=(lab[1]||'Salah').toLowerCase();
  if(t==='b'||t==='benar'||t===l1)return 'B';if(t==='s'||t==='salah'||t===l2)return 'S';return null}
function parse(text){
  const lines=String(text||'').replace(/\r/g,'').split('\n');
  const errors=[],warnings=[],soal=[],grups={};
  let grup=null,cur=null,capture=null,pendingType=null,target='teks',gc=0;
  const E=(line,msg)=>errors.push({line,msg});
  const W=(line,msg)=>warnings.push({line,msg});
  const newQ=(ln,written)=>{cur={no:soal.length+1,written,line:ln,tipe:pendingType||null,teks:'',bacaan:null,bacaanTitle:'',grupId:grup?grup.id:null,opsi:[],pernyataan:[],labelkat:null,kunciRaw:'',jawaban:[],kunci:[],kiri:[],kanan:[],kunciJodoh:{},labeljodoh:null,skor:1,bahas:''};pendingType=null;target='teks';soal.push(cur)};
  const addOpt=(k,t,ln)=>{if(!cur)return E(ln,'Opsi di luar soal');if(cur.opsi.some(o=>o.k===k))return E(ln,'Opsi '+k+' duplikat');if(cur.opsi.length>=8)return E(ln,'Maksimal 8 opsi (A–H)');cur.opsi.push({k,t});target='opt'};
  for(let i=0;i<lines.length;i++){
    const ln=i+1,raw=lines[i],t=raw.trim();
    if(capture){
      if(capture.kind==='bc'&&/^\[\/bc\]\s*$/i.test(t)){
        const body=capture.buf.join('\n');
        if(cur){if(cur.bacaan!=null)W(ln,'Bacaan soal menimpa bacaan sebelumnya');cur.bacaan=body;cur.bacaanTitle=capture.title;}
        else if(grup){grup.bacaan=body;grup.title=capture.title;}
        else E(capture.line,'[bc] harus di dalam soal atau [grup]');
        capture=null;continue;
      }
      if(capture.kind==='opt'&&/^\[\/opt\]\s*$/i.test(t)){
        if(!cur)E(capture.line,'[opt] di luar soal');
        else{const ex=cur.opsi.find(o=>o.k===capture.k);if(ex){if(ex.t)E(ln,'Opsi '+capture.k+' duplikat');else ex.t=capture.buf.join('\n');}else addOpt(capture.k,capture.buf.join('\n'),capture.line);}
        capture=null;target='opt';continue;
      }
      capture.buf.push(raw);continue;
    }
    if(!t||t.startsWith('#')){if(cur&&(target==='teks'||target==='bahas'))cur[target==='teks'?'teks':'bahas']+='\n';continue}
    let m;
    if(/^\[grup\]\s*$/i.test(t)){if(grup)E(ln,'[grup] bersarang');else{gc++;grup={id:'g'+gc,bacaan:null,title:'',line:ln};grups[grup.id]=grup;}cur=null;target='teks';continue}
    if(/^\[\/grup\]\s*$/i.test(t)){if(!grup)E(ln,'[/grup] tanpa pembuka');else{if(grup.bacaan==null)W(grup.line,'[grup] tanpa bacaan [bc]');grup=null;cur=null;target='teks';}continue}
    if(m=t.match(/^\[bc(?::(.*))?\]\s*$/i)){capture={kind:'bc',title:(m[1]||'').trim(),buf:[],line:ln};continue}
    if(m=t.match(/^\[opt:([A-Ha-h])\]\s*$/i)){capture={kind:'opt',k:m[1].toUpperCase(),buf:[],line:ln};continue}
    if(m=t.match(/^\[tipesoal:([^\]]+)\]\s*$/i)){const ty=normType(m[1]);if(cur&&!cur.tipe&&!cur.teks.trim())cur.tipe=ty;else pendingType=ty;continue}
    if(m=t.match(/^\[labeljodoh:([^\]]+)\]\s*$/i)){if(!cur)E(ln,'[labeljodoh] di luar soal');else{const p=m[1].split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(p.length!==2)E(ln,'[labeljodoh] harus 2 label dipisah ; ');else cur.labeljodoh=p;}continue}
    if(m=t.match(/^\[labelkat:([^\]]+)\]\s*$/i)){if(!cur)E(ln,'[labelkat] di luar soal');else{const p=m[1].split(/[;|]/).map(x=>x.trim()).filter(Boolean);if(p.length!==2)E(ln,'[labelkat] harus 2 label dipisah ; ');else cur.labelkat=p;}continue}
    if(cur&&cur.tipe==='jodoh'&&!cur.kunciRaw&&t.indexOf('[tipesoal:')<0&&(m=t.match(/^(\d+)[.)]\s+(.*)$/))){if(cur.kiri.some(o=>o.k===m[1]))E(ln,'Premis '+m[1]+' duplikat');else cur.kiri.push({k:m[1],t:m[2]});target='jL';continue}
if(m=t.match(/^(\d+)[.)]\s+(.*)$/)){newQ(ln,+m[1]);let rest=m[2];const tm=rest.match(/^\[tipesoal:([^\]]+)\]\s*/i);if(tm){cur.tipe=normType(tm[1]);rest=rest.slice(tm[0].length);}cur.teks=rest;target='teks';continue}
    if(!cur){E(ln,'Baris di luar soal — mulai dengan "1." atau [grup]');continue}
    if(m=t.match(/^KUNCI:\s*(.+)$/i)){cur.kunciRaw=m[1].trim();target='idle';continue}
    if(m=t.match(/^SKOR:\s*([\d.,]+)/i)){cur.skor=parseFloat(m[1].replace(',','.'))||0;target='idle';continue}
    if(m=t.match(/^(?:BAHAS|PEMBAHASAN):\s*(.*)$/i)){cur.bahas=m[1];target='bahas';continue}
    if(m=t.match(/^\[opg:([A-Ha-h])\|([^\]]+)\]\s*$/i)){const url=m[2].trim();if(!BB.validUrl(url))E(ln,'URL opsi gambar tidak valid');addOpt(m[1].toUpperCase(),'[urlg:'+url+']',ln);continue}
    if(cur&&cur.tipe==='jodoh'&&!cur.kunciRaw&&(m=t.match(/^([A-H])[.)]\s+(.*)$/))){if(cur.kanan.some(o=>o.k===m[1]))E(ln,'Respons '+m[1]+' duplikat');else cur.kanan.push({k:m[1],t:m[2]});target='jR';continue}
if(m=t.match(/^([A-H])[.)]\s+(.*)$/)){addOpt(m[1],m[2],ln);continue}
    if(m=t.match(/^[*-]\s+(.*?)\s*(?:\(([BSbs])\)|=>\s*([BSbs]))\s*$/)){cur.pernyataan.push({t:m[1],k:(m[2]||m[3]).toUpperCase()});target='stmt';continue}
    if(m=t.match(/^\*\s+(.*)$/)){cur.pernyataan.push({t:m[1],k:null});target='stmt';continue}
    if(target==='bahas')cur.bahas+='\n'+t;
    else if(target==='opt'&&cur.opsi.length)cur.opsi[cur.opsi.length-1].t+='\n'+t;
    else if(target==='stmt'&&cur.pernyataan.length)cur.pernyataan[cur.pernyataan.length-1].t+='\n'+t;
else if(target==='jL'&&cur.kiri.length)cur.kiri[cur.kiri.length-1].t+='\n'+t;
else if(target==='jR'&&cur.kanan.length)cur.kanan[cur.kanan.length-1].t+='\n'+t;
    else if(target==='teks')cur.teks+='\n'+t;
    else W(ln,'Baris tidak dikenal diabaikan: '+t.slice(0,40));
  }
  if(capture)E(capture.line,'['+(capture.kind==='bc'?'bc':'opt')+'] belum ditutup');
  if(grup)W(grup.line,'[grup] belum ditutup');
  if(!soal.length)E(1,'Tidak ada soal — mulai dengan "1. teks soal"');
  const bbField=(q,src,name)=>{if(!src)return;const c=BB.check(src);c.errors.forEach(e=>E(q.line+(e.line-1),name+': '+e.msg));c.warnings.forEach(w=>W(q.line+(w.line-1),name+': '+w.msg));};
  for(const q of soal){
    if(q.grupId&&!q.bacaan&&grups[q.grupId]&&grups[q.grupId].bacaan!=null){q.bacaan=grups[q.grupId].bacaan;q.bacaanTitle=grups[q.grupId].title;}
    if(!q.tipe){
      if(q.kiri.length&&q.kanan.length)q.tipe='jodoh';
else if(q.pernyataan.length)q.tipe='kategori';
      else if(q.opsi.length)q.tipe=q.kunciRaw.split(/[,;|]/).filter(x=>x.trim()).length>1?'pgk':'pg';
      else if(q.kunciRaw)q.tipe='isian';
    }
    if(!TYPES[q.tipe]){E(q.line,'Tipe soal tidak dikenal: '+(q.tipe||'(kosong)')+' — tambah [tipesoal:pg|pgk|kategori|isian]');continue}
    if(!q.teks.trim())E(q.line,'Teks soal kosong');
    if(!(q.skor>0))E(q.line,'SKOR harus angka > 0');
    if(q.tipe==='pg'||q.tipe==='pgk'){
      const keys=q.kunciRaw.split(/[,;|]/).map(x=>x.trim().toUpperCase()).filter(Boolean);
      q.kunci=keys;
      if(q.opsi.length<2)E(q.line,'Opsi kurang dari 2');
      if(q.tipe==='pg'&&keys.length!==1)E(q.line,'PG: KUNCI harus tepat 1 (mis. KUNCI: B)');
      if(q.tipe==='pgk'&&!keys.length)E(q.line,'PGK: KUNCI kosong (mis. KUNCI: A,C)');
      if(q.tipe==='pgk'&&keys.length===1)W(q.line,'PGK hanya 1 kunci — pertimbangkan [tipesoal:pg]');
      keys.forEach(k=>{if(!q.opsi.some(o=>o.k===k))E(q.line,'Kunci '+k+' di luar opsi')});
    }else if(q.tipe==='kategori'){
      const lab=q.labelkat||['Benar','Salah'];q.labelkat=lab;
      if(!q.pernyataan.length)E(q.line,'Kategori: minimal 1 pernyataan (* teks (B)/(S))');
      const missing=q.pernyataan.filter(p=>!p.k);
      if(missing.length&&q.kunciRaw){
        const toks=katTokens(q.kunciRaw,lab,q.pernyataan.length);
        if(toks.length!==q.pernyataan.length)E(q.line,'Jumlah KUNCI kategori ('+toks.length+') ≠ jumlah pernyataan ('+q.pernyataan.length+')');
        else q.pernyataan.forEach((p,i)=>{if(!p.k){const mk=mapKat(toks[i],lab);if(mk)p.k=mk;else E(q.line,'KUNCI kategori tidak dikenal: '+toks[i]);}});
      }
      q.pernyataan.forEach((p,i)=>{if(!p.k)E(q.line,'Pernyataan '+(i+1)+' belum punya kunci (B)/(S)')});
    }else if(q.tipe==='jodoh'){
const lk=q.kiri.map(o=>o.k),rk=q.kanan.map(o=>o.k);
if(q.kiri.length<2)E(q.line,'Menjodohkan: minimal 2 premis (1. 2. ...)');
if(q.kanan.length<2)E(q.line,'Menjodohkan: minimal 2 respons (A. B. ...)');
if(q.kanan.length<q.kiri.length)E(q.line,'Jumlah respons kurang dari premis');
if(q.kanan.length===q.kiri.length)W(q.line,'Respons = premis (tanpa pengecoh)');
const pairs={};
const kt=String(q.kunciRaw||'').split(/[,;]/).map(x=>x.trim()).filter(Boolean);
if(kt.length&&kt.every(x=>/^\d+\s*-\s*[A-Ha-h]$/.test(x))){kt.forEach(x=>{const mm=x.match(/^(\d+)\s*-\s*([A-Ha-h])$/);pairs[mm[1]]=mm[2].toUpperCase()})}
else if(kt.length===q.kiri.length&&kt.every(x=>/^[A-Ha-h]$/.test(x))){q.kiri.forEach((o,i)=>{pairs[o.k]=kt[i].toUpperCase()})}
else if(kt.length)E(q.line,'KUNCI menjodohkan: pakai "1-B, 2-C, 3-A" atau huruf urut premis "B, C, A"');
q.kunciJodoh=pairs;q.kunci=pairs;
lk.forEach(k=>{if(!pairs[k])E(q.line,'Premis '+k+' belum punya kunci')});
Object.keys(pairs).forEach(k=>{if(lk.indexOf(k)<0)E(q.line,'Kunci menunjuk premis '+k+' yang tidak ada');if(rk.indexOf(pairs[k])<0)E(q.line,'Kunci '+k+'-'+pairs[k]+' menunjuk respons yang tidak ada')});
const used={};Object.keys(pairs).forEach(k=>{const v=pairs[k];if(used[v])E(q.line,'Respons '+v+' dipakai lebih dari satu premis');used[v]=1});
q.labeljodoh=q.labeljodoh||['Kolom A','Kolom B'];

    }else if(q.tipe==='uraian'){q.jawaban=q.kunciRaw.split('|').map(x=>x.trim()).filter(Boolean);if(!q.jawaban.length)E(q.line,'Uraian: KUNCI kata kunci kosong (pisahkan dengan |)');}
            else if(q.tipe==='isian'){
      q.jawaban=q.kunciRaw.split('|').map(x=>x.trim()).filter(Boolean);
      if(!q.jawaban.length)E(q.line,'Isian: KUNCI kosong (alternatif pakai |)');
    }
    bbField(q,q.teks,'Teks soal');bbField(q,q.bacaan,'Bacaan');bbField(q,q.bahas,'Pembahasan');
    q.opsi.forEach(o=>bbField(q,o.t,'Opsi '+o.k));
    q.pernyataan.forEach((p,i)=>bbField(q,p.t,'Pernyataan '+(i+1)));
q.kiri.forEach(o=>bbField(q,o.t,'Premis '+o.k));q.kanan.forEach(o=>bbField(q,o.t,'Respons '+o.k));
    if(q.bacaan&&q.bacaan.length>2000&&!q.grupId)W(q.line,'Bacaan panjang — pertimbangkan [grup]');
    if(!q.bahas.trim())W(q.line,'Tanpa pembahasan');
  }
  if(soal.some(q=>q.written!==q.no))W(1,'Nomor soal diurutkan ulang otomatis');
  const stats={total:soal.length,poin:soal.reduce((a,q)=>a+(q.skor||1),0),perTipe:{}};
  soal.forEach(q=>{stats.perTipe[q.tipe]=(stats.perTipe[q.tipe]||0)+1});
  return {soal,errors,warnings,stats};
}
return {parse,score,norm,TYPES};
})();
