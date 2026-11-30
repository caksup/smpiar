/* Antrean hasil: gagal/offline disimpan lokal, dikirim ulang otomatis/manual */
const Sync=(function(){
const KEY='je_sync_queue';
function all(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function write(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}paint()}
function push(id,data){const a=all().filter(x=>x.id!==id);a.push({id,data,at:Date.now()});write(a)}
function drop(id){write(all().filter(x=>x.id!==id))}
async function save(id,data){
  try{await db.collection('hasil').doc(id).set(data);drop(id);return true}
  catch(e){push(id,data);return false}
}
async function flush(){
  const a=all();if(!a.length){paint();return {ok:0,fail:0}}
  let ok=0,fail=0;
  for(const it of a){try{await db.collection('hasil').doc(it.id).set(it.data);drop(it.id);ok++}catch(e){fail++}}
  paint();
  if(ok)toast(ok+' hasil tertunda berhasil dikirim ✓');
  if(fail)toast(fail+' hasil masih tertunda','warn');
  return {ok,fail};
}
function mount(){
  const act=document.querySelector('.tact');if(!act||document.getElementById('syncBadge'))return;
  const b=document.createElement('button');b.className='badge b-warn';b.id='syncBadge';b.hidden=true;b.type='button';
  act.insertBefore(b,act.firstChild);
  b.onclick=async()=>{b.disabled=true;await flush();b.disabled=false};
  paint();
}
function paint(){const b=document.getElementById('syncBadge');if(!b)return;const n=all().length;b.hidden=!n;b.innerHTML=I('upload',14)+' '+n+' tertunda';b.title='Klik untuk kirim ulang'}
addEventListener('online',()=>flush());
return {all,push,drop,save,flush,mount,paint};
})();
