/* J50 — Preview Paket Soal: simulasi ujian tanpa menyimpan hasil */
async function previewPaket(id){
const s=Sess.get();
if(!s){toast('Login dulu untuk preview','err');return location.hash='#/login'}
const d=await db.collection('paket').doc(id).get();
if(!d.exists){toast('Paket tidak ada','err');return location.hash='#/dashboard'}
const paket={id:d.id,...d.data()};
if(!paket.jenis)paket.jenis=paket.mode==='latihan'?'latihan':'tka';
const canPreview=s.role==='admin'||s.role==='operator'||(s.role==='guru'&&paket.guruId===s.id);
if(!canPreview){toast('Tidak punya akses preview paket ini','err');return location.hash='#/dashboard'}
const sn=await db.collection('paket').doc(id).collection('soal').get();
const soal=sn.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(a.no||0)-(b.no||0));
if(!soal.length){toast('Paket belum punya soal','err');return location.hash='#/dashboard'}
try{const m=await db.collection('mapel').doc(paket.mapel).get();if(m.exists)paket.mapelNama=m.data().nama}catch(e){}
Exam.start(paket,soal,{preview:true})}
async function previewFromUrl(){
const h=(location.hash||'').slice(2);const[name,arg]=h.split('/');
if(name!=='preview'||!arg)return false;
await previewPaket(decodeURIComponent(arg));
return true;
}
