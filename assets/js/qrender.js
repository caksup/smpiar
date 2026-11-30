/* Renderer soal: kartu tunggal, list interaktif, review — dipakai editor & ujian */
const QR=(function(){
function bc(q){if(q.bacaan==null||q.bacaan==='')return '';return '<details class="bc-box" open><summary>'+I('book',16)+' Bacaan'+(q.bacaanTitle?': '+esc(q.bacaanTitle):'')+'</summary><div class="bc-body">'+BB.render(q.bacaan)+'</div></details>'}
function card(q,i,ans,review,withCheck){
  const r=review?Soal.score(q,ans):null;
  let badge='<span class="badge b-pri">Soal '+(i+1)+'</span>';
  if(review)badge='<span class="badge '+(r.full?'b-ok':(r.s>0?'b-warn':'b-err'))+'">Soal '+(i+1)+' • '+r.s+'/'+r.max+'</span>';
  let h='<div class="card qcard" data-idx="'+i+'"><div class="qhead">'+badge+'<span class="badge">'+(Soal.TYPES[q.tipe]||q.tipe)+'</span></div><div class="qtext">'+BB.render(q.teks)+'</div>';
  if(q.tipe==='pg'||q.tipe==='pgk'){
    if(q.tipe==='pgk')h+='<div class="qhint">'+I('info',14)+' Jawaban benar lebih dari satu — pilih semua yang benar.</div>';
    h+='<div class="qopts">'+(q.opsi||[]).map(o=>{
      const sel=q.tipe==='pg'?ans===o.k:(Array.isArray(ans)&&ans.includes(o.k));
      const key=q.tipe==='pg'?(q.kunci||[])[0]===o.k:(q.kunci||[]).includes(o.k);
      let cls='qopt';if(review){cls+=' rv';if(key)cls+=' ok';else if(sel)cls+=' bad';if(sel)cls+=' sel';}else if(sel)cls+=' sel';
      const mark=review?(key?I('check',16):(sel?I('x',16):'')):'';
      return '<div class="'+cls+'" data-k="'+o.k+'"'+(review?'':' role="button" tabindex="0"')+'><span class="ok-key">'+o.k+'</span><span class="oc">'+BB.render(o.t)+'</span>'+mark+'</div>';
    }).join('')+'</div>';
  }else if(q.tipe==='kategori'){
    const lab=q.labelkat||['Benar','Salah'];
    h+='<div class="qhint">'+I('info',14)+' Tentukan '+esc(lab[0])+' / '+esc(lab[1])+' untuk setiap pernyataan.</div><div class="tblwrap"><table class="tbl kat-tbl"><thead><tr><th>Pernyataan</th><th>'+esc(lab[0])+'</th><th>'+esc(lab[1])+'</th></tr></thead><tbody>'+
    (q.pernyataan||[]).map((p,r)=>{const v=(ans||{})[r];
      if(review){const ok=v===p.k;return '<tr><td>'+BB.render(p.t)+'</td><td colspan="2"><span class="badge '+(ok?'b-ok':'b-err')+'">'+(v?esc(v==='B'?lab[0]:lab[1]):'(kosong)')+'</span> → kunci: <b>'+esc(p.k==='B'?lab[0]:lab[1])+'</b></td></tr>';}
      return '<tr><td>'+BB.render(p.t)+'</td><td><button class="bsbtn'+(v==='B'?' sel':'')+'" data-row="'+r+'" data-k="B">'+esc(lab[0].charAt(0))+'</button></td><td><button class="bsbtn'+(v==='S'?' sel':'')+'" data-row="'+r+'" data-k="S">'+esc(lab[1].charAt(0))+'</button></td></tr>';
    }).join('')+'</tbody></table></div>';
  }else if(q.tipe==='jodoh'){
const jl=q.labeljodoh||['Kolom A','Kolom B'];
const kr=q.kiri||[],kn=q.kanan||[],map=(ans&&typeof ans==='object')?ans:{};
const rows=Math.max(kr.length,kn.length);
let body='';
for(let r=0;r<rows;r++){
const L=kr[r],Rt=kn[r];
const lcls=review?(L&&map[L.k]?(map[L.k]===(q.kunciJodoh||{})[L.k]?' benar':' salah'):' salah'):(L&&map[L.k]?' terhubung':'');
const rused=Object.keys(map).find(k=>Rt&&map[k]===Rt.k);
const rcls=review?(rused?(map[rused]===(q.kunciJodoh||{})[rused]?' benar':' salah'):''):(rused?' terhubung':'');
body+='<tr><td>'+(L?'<div class="jd-card'+lcls+'" data-idx="'+i+'" data-side="L" data-id="'+esc(L.k)+'"><b>'+esc(L.k)+'.</b> '+BB.render(L.t)+'<span class="jd-dot jd-dl"></span></div>':'')+'</td><td class="jd-mid"></td><td>'+(Rt?'<div class="jd-card jd-right'+rcls+'" data-idx="'+i+'" data-side="R" data-id="'+esc(Rt.k)+'"><span class="jd-dot jd-dr"></span><b>'+esc(Rt.k)+'.</b> '+BB.render(Rt.t)+'</div>':'')+'</td></tr>';
}
h+='<div class="qhint">'+I('info',14)+' Klik kartu kiri lalu kartu kanan untuk memasangkan. Satu respons hanya untuk satu premis.</div><div class="jd-wrap" data-idx="'+i+'"><canvas class="jd-cv"></canvas><table class="jd-tbl"><thead><tr><th>'+esc(jl[0])+'</th><th class="jd-mid">Garis Hubung</th><th>'+esc(jl[1])+'</th></tr></thead><tbody>'+body+'</tbody></table></div>';
if(review){const m=q.kunciJodoh||{};h+='<div class="rvline tx-ok">Kunci: <b>'+kr.map(o=>esc(o.k+'-'+(m[o.k]||'?'))).join('; ')+'</b></div>';}

  }else if(q.tipe==='uraian'){
if(review){
const txt=String(ans||'');const nv=Soal.norm(txt);const ks=q.jawaban||[];
const hit=ks.filter(k=>nv.includes(Soal.norm(k)));
h+='<div class="rvline '+(ks.length&&hit.length===ks.length?'tx-ok':'tx-err')+'">Jawabanmu:</div><div class="uraian-ans">'+esc(txt||'(kosong)')+'</div>';
h+='<div class="rvline tx-ok">Kata kunci rubrik: <b>'+ks.map(esc).join(' • ')+'</b></div>';
h+='<div class="rvline mut">Kata kunci ditemukan: '+hit.length+'/'+ks.length+'</div>';
}else{
h+='<textarea class="input qura" rows="6" placeholder="Tulis jawaban uraian (satu kalimat / beberapa paragraf)…">'+esc(ans||'')+'</textarea>';
}
}
                          else{
                              if(review){const ok=Soal.norm(ans)&&(q.jawaban||[]).some(j=>Soal.norm(j)===Soal.norm(ans));
      h+='<div class="rvline '+(ok?'tx-ok':'tx-err')+'">Jawabanmu: <b>'+esc(ans||'(kosong)')+'</b></div><div class="rvline tx-ok">Kunci: <b>'+(q.jawaban||[]).map(esc).join(' / ')+'</b></div>';
    }else h+='<input class="input qisi" placeholder="Ketik jawaban singkat…" value="'+esc(ans||'')+'" autocomplete="off">';
  }
  if(review&&q.bahas)h+='<div class="bahas"><b>'+I('book',16)+' Pembahasan</b><div>'+BB.render(q.bahas)+'</div></div>';
  if(withCheck)h+='<div class="qactions"><button class="btn ghost qcheck" data-idx="'+i+'">'+(review?I('eye',16)+' Sembunyikan':I('check',16)+' Periksa')+'</button></div>';
  return h+'</div>';
}

function drawJodoh(wrap,q,ans,review){
const cv=wrap.querySelector('.jd-cv');if(!cv)return;
const ctx=cv.getContext('2d');const W=wrap.offsetWidth,H=wrap.offsetHeight;
cv.width=W;cv.height=H;ctx.clearRect(0,0,W,H);
const map=(ans&&typeof ans==='object')?ans:{};const kunci=q.kunciJodoh||{};
const rw=wrap.getBoundingClientRect();
wrap.querySelectorAll('.jd-card').forEach(c=>c.classList.remove('terhubung'));
Object.keys(map).forEach(k=>{
const v=map[k];
const eL=wrap.querySelector('.jd-card[data-side="L"][data-id="'+k+'"]');
const eR=wrap.querySelector('.jd-card[data-side="R"][data-id="'+v+'"]');
if(!eL||!eR)return;
if(!review){eL.classList.add('terhubung');eR.classList.add('terhubung')}
const dL=eL.querySelector('.jd-dl'),dR=eR.querySelector('.jd-dr');if(!dL||!dR)return;
const a=dL.getBoundingClientRect(),b=dR.getBoundingClientRect();
ctx.beginPath();ctx.moveTo(a.left+a.width/2-rw.left,a.top+a.height/2-rw.top);ctx.lineTo(b.left+b.width/2-rw.left,b.top+b.height/2-rw.top);
ctx.strokeStyle=review?(v===kunci[k]?'#27ae60':'#c0392b'):'#2980b9';ctx.lineWidth=3;ctx.stroke();
});
}
function bindJodoh(root){
root.querySelectorAll('.jd-wrap').forEach(w=>{
const i=+w.dataset.idx;
w.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',()=>{const rec=window.__jdQ&&window.__jdQ[i];if(rec)drawJodoh(w,rec.q,rec.ans,rec.review)},{once:true})});
});
}
function jdClick(cardEl,q,i,ans){
const wrap=cardEl.closest('.jd-wrap');if(!wrap)return null;
const side=cardEl.dataset.side,id=cardEl.dataset.id;
const sel=window.__jdSel||(window.__jdSel={});
const st=sel[i]||(sel[i]={L:null,R:null});
const map=Object.assign({},(ans&&typeof ans==='object')?ans:{});
wrap.querySelectorAll('.jd-card.aktif').forEach(c=>c.classList.remove('aktif'));
if(side==='L'){delete map[id];st.L=id;st.R=null;cardEl.classList.add('aktif')}
else{Object.keys(map).forEach(k=>{if(map[k]===id)delete map[k]});st.R=id;cardEl.classList.add('aktif');
if(st.L){map[st.L]=id;st.L=null;st.R=null;wrap.querySelectorAll('.jd-card.aktif').forEach(c=>c.classList.remove('aktif'))}}
drawJodoh(wrap,q,map,false);
return map;
}
if(!window.__jdResize){window.__jdResize=1;addEventListener('resize',debounce(()=>{document.querySelectorAll('.jd-wrap').forEach(w=>{const i=+w.dataset.idx;const rec=window.__jdQ&&window.__jdQ[i];if(rec)drawJodoh(w,rec.q,rec.ans,rec.review)})},200))}
window.__jdQ={};
function groupHTML(soal,ansMap,review,withCheck){
  let h='',lastGrup=null;
  soal.forEach((q,i)=>{
    if(q.grupId){if(q.grupId!==lastGrup){h+='<div class="grp-head">'+I('layers',14)+' Bacaan bersama (grup)</div>'+bc(q);lastGrup=q.grupId;}}
    else{lastGrup=null;h+=bc(q);}
    h+=card(q,i,ansMap?ansMap[q.id||i]:undefined,review,withCheck);
  });
  return h;
}
function list(container,soal){
  const answers={},checked={};let showAll=false;
  function render(){
    let h='<div class="row spread" style="margin-bottom:10px"><div class="mut">'+soal.length+' soal • klik opsi untuk menjawab</div><div class="row"><button class="btn ghost" id="qAllKey">'+(showAll?I('eye',16)+' Mode Latihan':I('check',16)+' Semua Kunci')+'</button><button class="btn ghost" id="qReset">'+I('refresh',16)+' Reset</button></div></div>';
    let lastGrup=null;
    soal.forEach((q,i)=>{
      if(q.grupId){if(q.grupId!==lastGrup){h+='<div class="grp-head">'+I('layers',14)+' Bacaan bersama (grup)</div>'+bc(q);lastGrup=q.grupId;}}
      else{lastGrup=null;h+=bc(q);}
      h+=card(q,i,answers[i],showAll||checked[i],true);
    });
    container.innerHTML=h;BB.bindZoom(container);
    soal.forEach((q,i)=>{if(q.tipe==='jodoh'){window.__jdQ[i]={q:q,ans:answers[i],review:showAll||checked[i]};const w=container.querySelector('.jd-wrap[data-idx="'+i+'"]');if(w){bindJodoh(container);drawJodoh(w,q,answers[i],showAll||checked[i])}}});
  }
  container.onclick=e=>{
    const all=e.target.closest('#qAllKey');if(all){showAll=!showAll;render();return}
    const rs=e.target.closest('#qReset');if(rs){for(const k in answers)delete answers[k];for(const k in checked)delete checked[k];showAll=false;render();return}
    const ck=e.target.closest('.qcheck');if(ck){checked[+ck.dataset.idx]=!checked[+ck.dataset.idx];render();return}
    const card=e.target.closest('.qcard');if(!card)return;const i=+card.dataset.idx,q=soal[i];if(showAll||checked[i])return;
    const opt=e.target.closest('.qopt');if(opt&&(q.tipe==='pg'||q.tipe==='pgk')){const k=opt.dataset.k;
      if(q.tipe==='pg')answers[i]=k;else{const a=new Set(Array.isArray(answers[i])?answers[i]:[]);a.has(k)?a.delete(k):a.add(k);answers[i]=[...a].sort();}
      render();return;}
    const bs=e.target.closest('.bsbtn');if(bs&&q.tipe==='kategori'){const a=(answers[i]&&typeof answers[i]==='object')?Object.assign({},answers[i]):{};a[bs.dataset.row]=bs.dataset.k;answers[i]=a;render();return;}
    const jd=e.target.closest('.jd-card');if(jd&&q.tipe==='jodoh'){const m=jdClick(jd,q,i,answers[i]);if(m){answers[i]=m;window.__jdQ[i]={q:q,ans:m,review:false};const w=jd.closest('.jd-wrap');if(w)drawJodoh(w,q,m,false)}return;}
  };
  container.oninput=e=>{const card=e.target.closest('.qcard');if(!card)return;const i=+card.dataset.idx;if((soal[i].tipe==='isian'&&e.target.classList.contains('qisi'))||(soal[i].tipe==='uraian'&&e.target.classList.contains('qura')))answers[i]=e.target.value;};
  render();
}
function review(container,soal,ansMap){container.innerHTML=groupHTML(soal,ansMap,true,false);BB.bindZoom(container);soal.forEach((q,i)=>{if(q.tipe==='jodoh'){window.__jdQ[i]={q:q,ans:ansMap?ansMap[q.id||i]:undefined,review:true};const w=container.querySelector('.jd-wrap[data-idx="'+i+'"]');if(w){bindJodoh(container);drawJodoh(w,q,ansMap?ansMap[q.id||i]:undefined,true)}}})}
return {bc,card,list,review,drawJodoh,bindJodoh,jdClick};
})();
