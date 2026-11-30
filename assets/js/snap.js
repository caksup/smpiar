/* Snapshot soal per versi paket: hasil ujian tidak lagi membawa salinan soal penuh */
const Snap=(function(){
const TTL=7*24*3600e3;
const key=id=>'snap_'+id;
function pack(soal){return soal.map(q=>Object.assign({id:q.id,no:q.no},SoalTools.store(q)))}
async function ensure(paket,soal){
  const ver=paket.updatedAt||paket.createdAt||0;
  const id=paket.id+'_v'+ver;
  const c=Quota.get(key(id));
  if(c)return id;
  const data={paketId:paket.id,versi:ver,soal:pack(soal),createdAt:Date.now()};
  try{
    const d=await db.collection('snaps').doc(id).get();
    if(d.exists){Quota.set(key(id),d.data().soal||data.soal,TTL);return id}
    await db.collection('snaps').doc(id).set(data);
    Quota.set(key(id),data.soal,TTL);
  }catch(e){Quota.set(key(id),data.soal,TTL)}
  return id;
}
async function load(id){
  const c=Quota.get(key(id));if(c)return c;
  try{const d=await db.collection('snaps').doc(id).get();if(d.exists){const s=d.data().soal||[];Quota.set(key(id),s,TTL);return s}}catch(e){}
  return null;
}
async function forHasil(h){
  if(Array.isArray(h.snapshot)&&h.snapshot.length)return h.snapshot;
  if(h.snapId){const s=await load(h.snapId);if(s)return s}
  try{const sn=await db.collection('paket').doc(h.paketId).collection('soal').get();return sn.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(a.no||0)-(b.no||0))}catch(e){return[]}
}
return {ensure,load,forHasil,pack};
})();
