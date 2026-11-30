/* Modal konfirmasi: judul tengah + ikon kiri, isi rata kiri, statistik berwarna */
function confirmBox(msg,ok='Ya, lanjut',opts={}){
  return new Promise(res=>{
    const title=opts.title||'Konfirmasi',icon=opts.icon||'info';
    const stats=(opts.stats||[]).map(s=>'<div class="cfm-stat '+esc(s.cls||'')+'">'+I(s.icon||'info',18)+'<span>'+esc(s.text||'')+'</span></div>').join('');
    const w=document.createElement('div');w.className='overlay cfm';
    w.innerHTML='<div class="modal card cfm-card" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'+
      '<div class="cfm-head"><span class="cfm-ic">'+I(icon,22)+'</span><h3>'+esc(title)+'</h3><span></span></div>'+
      '<div class="cfm-body">'+msg+stats+'</div>'+
      '<div class="cfm-actions"><button class="btn ghost" id="cNo">'+esc(opts.cancel||'Batal')+'</button>'+
      '<button class="btn '+(opts.danger?'danger':'pri')+'" id="cOk"'+(opts.disableOk?' disabled':'')+'>'+esc(ok)+'</button></div></div>';
    document.body.appendChild(w);
    const done=v=>{document.removeEventListener('keydown',onKey);w.remove();res(v)};
    const onKey=e=>{if(e.key==='Escape')done(false)};
    document.addEventListener('keydown',onKey);
    w.querySelector('#cNo').onclick=()=>done(false);
    w.querySelector('#cOk').onclick=()=>{if(!w.querySelector('#cOk').disabled)done(true)};
    w.onclick=e=>{if(e.target===w)done(false)};
    requestAnimationFrame(()=>{(opts.disableOk?w.querySelector('#cNo'):w.querySelector('#cOk')).focus()});
  });
}
