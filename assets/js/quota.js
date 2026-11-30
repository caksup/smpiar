const Quota=(function(){
const P='je_q_';
function get(k){try{const o=JSON.parse(localStorage.getItem(P+k)||'null');if(o&&o.exp>Date.now())return o.v}catch(e){}return null}
function set(k,val,ttl){try{localStorage.setItem(P+k,JSON.stringify({v:val,exp:Date.now()+(ttl||60000)}))}catch(e){}}
function del(k){localStorage.removeItem(P+k)}
function clear(){Object.keys(localStorage).filter(k=>k.startsWith(P)).forEach(k=>localStorage.removeItem(k))}
async function cached(k,ttl,fn){const c=get(k);if(c!==null&&c!==undefined)return c;const val=await fn();set(k,val,ttl);return val}
const NEED=['guru','siswa','mapel','paket'];
function okShape(x){return x&&NEED.every(k=>typeof x[k]==='number')}
// FIXH: count() = 1 baca per 1000 entri indeks. Bila tidak ada, fallback lama.
async function cheap(){
const U=db.collection('users'),M=db.collection('mapel'),K=db.collection('paket'),H=db.collection('hasil');
if(typeof U.count!=='function')return null;
const n=async q=>{const s=await q.count().get();const d=s.data();return typeof d.count==='number'?d.count:null};
const [guru,siswa,mapel,paket,rilis,hasil]=await Promise.all([
n(U.where('role','==','guru')),n(U.where('role','==','siswa')),n(M),n(K),n(K.where('status','==','rilis')),n(H)]);
if([guru,siswa,mapel,paket,rilis,hasil].some(x=>typeof x!=='number'))return null;
return {guru,siswa,mapel,paket,hasil,rilis};
}
async function recompute(){
let val=null;
try{val=await cheap()}catch(e){val=null}
if(!val){
const [u,m,p,h]=await Promise.all([db.collection('users').get(),db.collection('mapel').get(),db.collection('paket').get(),db.collection('hasil').get()]);
const us=u.docs.map(d=>d.data());
val={guru:us.filter(x=>x.role==='guru').length,siswa:us.filter(x=>x.role==='siswa').length,mapel:m.size,paket:p.size,hasil:h.size,rilis:p.docs.filter(d=>d.data().status==='rilis').length};
}
val.updatedAt=Date.now();val.stale=false;
try{await db.collection('stats').doc('app').set(val)}catch(e){}
set('stats',val,300000);return val;
}
async function stats(force=false){
if(!force){const c=get('stats');if(okShape(c)&&!c.stale)return c}
if(!force){try{const d=await db.collection('stats').doc('app').get();if(d.exists){const val=d.data();if(okShape(val)&&!val.stale){set('stats',val,300000);return val}}}catch(e){}}
return recompute();
}
// FIXH: dulu delete() -> memicu recompute penuh. Kini hanya tandai stale.
function bumpStats(){del('stats');try{db.collection('stats').doc('app').set({stale:true,updatedAt:Date.now()},{merge:true}).catch(()=>{})}catch(e){}}
async function page(baseQuery,size,last){let q=baseQuery.limit(size);if(last)q=q.startAfter(last);const sn=await q.get();return {docs:sn.docs,last:sn.docs[sn.docs.length-1]||null,done:sn.docs.length<size}}
return {get,set,del,clear,cached,stats,bumpStats,recompute,page};
})();
