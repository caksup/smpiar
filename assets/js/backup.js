/* Backup U1: sertakan koleksi snaps (snapshot versi). Auth/PIN tidak diubah. */
async function commitChunks(ops){for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(fn=>fn(b));await b.commit()}}
const omitId=o=>{const c={...o};delete c.id;return c};
async function exportPaket(id){
  const d=await db.collection('paket').doc(id).get();if(!d.exists)return toast('Paket tidak ada','err');
  const so=await d.ref.collection('soal').get();
  const obj={app:'JagatExam',tipe:'paket',version:window.APP_V,exportedAt:Date.now(),paket:{id:d.id,...d.data()},soal:so.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(a.no||0)-(b.no||0))};
  download('paket-'+id+'.json',JSON.stringify(obj,null,2),'application/json');toast('Paket diekspor');
}
async function importPaketFile(file){
  let obj;try{obj=JSON.parse(await file.text())}catch(e){return toast('File JSON tidak valid','err')}
  if(!obj||obj.tipe!=='paket'||!obj.paket||!Array.isArray(obj.soal))return toast('Bukan file paket JagatExam','err');
  const bad=obj.soal.filter(q=>SoalTools.validate(q).errors.length);
  if(bad.length)return toast(bad.length+' soal tidak valid — impor dibatalkan','err');
  const s=Sess.get();
  const p={...omitId(obj.paket),judul:(obj.paket.judul||'Paket')+' (impor)',status:'draft',guruId:s.id,guruNama:s.nama,createdBy:s.id,createdAt:Date.now(),updatedAt:Date.now(),jumlahSoal:obj.soal.length,totalPoin:obj.soal.reduce((a,q)=>a+(+q.skor||1),0)};
  const ref=await db.collection('paket').add(p);
  await commitChunks(obj.soal.map((q,i)=>b=>b.set(ref.collection('soal').doc(),{...SoalTools.store(q),no:i+1,createdAt:Date.now(),updatedAt:Date.now()})));
  Quota.bumpStats();toast('Paket diimpor: '+p.judul);return ref.id;
}
async function backupView(){
  const st=await Quota.stats(true);
  const [snaps]=await Promise.all([db.collection('snaps').get()]);
  $('#view').innerHTML='<h1 class="ptitle">Backup & Data</h1><div class="dashgrid"><div class="stat">'+I('users')+'<b>'+(st.guru+st.siswa)+'</b><span>Akun</span></div><div class="stat">'+I('book')+'<b>'+st.mapel+'</b><span>Mapel</span></div><div class="stat">'+I('layers')+'<b>'+st.paket+'</b><span>Paket</span></div><div class="stat">'+I('chart')+'<b>'+st.hasil+'</b><span>Hasil</span></div></div>'+
  '<div class="card"><h3>'+I('download')+' Export Backup Penuh</h3><p class="mut">Termasuk akun (hash PIN), mapel, paket+soal, hasil, snapshot versi, pengaturan. Simpan aman.</p><button class="btn pri" id="bkExport">'+I('download')+' Unduh Backup JSON</button></div>'+
  '<div class="card"><h3>'+I('upload')+' Restore Backup</h3><p class="mut">Menimpa dokumen dengan ID sama.</p><input type="file" id="bkFile" accept="application/json" class="input"><button class="btn warn" id="bkRestore" style="margin-top:8px">'+I('upload')+' Restore</button></div>'+
  '<div class="card"><h3>'+I('layers')+' Import Paket</h3><input type="file" id="pkFile" accept="application/json" class="input"><button class="btn ghost" id="pkImport" style="margin-top:8px">'+I('upload')+' Import Paket</button></div>'+
  '<div class="card err"><h3>'+I('alert')+' Zona Berbahaya</h3><div class="row"><button class="btn danger" id="bkDelHasil">'+I('trash')+' Hapus Semua Hasil</button><button class="btn danger" id="bkReset">'+I('trash')+' Reset Semua Data</button></div><p class="mut" style="margin-top:8px">Backup dulu. Tidak dapat dibatalkan.</p></div>';
  $('#bkExport').onclick=async()=>{
    const [u,m,p,h,sn,stt]=await Promise.all([db.collection('users').get(),db.collection('mapel').get(),db.collection('paket').get(),db.collection('hasil').get(),db.collection('snaps').get(),db.collection('settings').doc('app').get()]);
    const pakets=[];for(const d of p.docs){const so=await d.ref.collection('soal').get();pakets.push({id:d.id,...d.data(),soal:so.docs.map(x=>({id:x.id,...x.data()}))});}
    const bkDocs=(await db.collection('bank').get()).docs.map(d=>({id:d.id,...d.data()}));const bsDocs=(await db.collection('bankSet').get()).docs.map(d=>({id:d.id,...d.data()}));const obj={app:'JagatExam',tipe:'backup',version:window.APP_V,exportedAt:Date.now(),bank:bkDocs,bankSet:bsDocs,users:u.docs.map(d=>({id:d.id,...d.data()})),mapel:m.docs.map(d=>({id:d.id,...d.data()})),paket:pakets,hasil:h.docs.map(d=>({id:d.id,...d.data()})),snaps:sn.docs.map(d=>({id:d.id,...d.data()})),sesi:(await db.collection('sesi').get()).docs.map(d=>({id:d.id,...d.data()})),settings:stt.exists?stt.data():{}};
    download('jectka-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(obj,null,2),'application/json');toast('Backup diunduh');
  };
  $('#bkRestore').onclick=async()=>{
    const f=$('#bkFile').files[0];if(!f)return toast('Pilih file backup','warn');
    let obj;try{obj=JSON.parse(await f.text())}catch(e){return toast('JSON tidak valid','err')}
    if(!obj||obj.tipe!=='backup')return toast('Bukan file backup JagatExam','err');
    if(!(await confirmBox('Restore akan menimpa dokumen dengan ID sama. Lanjut?','Restore',{title:'Restore Backup',icon:'upload',danger:true})))return;
    const ops=[];
    (obj.users||[]).forEach(x=>ops.push(b=>b.set(db.collection('users').doc(x.id),omitId(x))));
    (obj.mapel||[]).forEach(x=>ops.push(b=>b.set(db.collection('mapel').doc(x.id),omitId(x))));
    (obj.paket||[]).forEach(pk=>{const data=omitId({...pk});delete data.soal;ops.push(b=>b.set(db.collection('paket').doc(pk.id),data));(pk.soal||[]).forEach(q=>ops.push(b=>b.set(db.collection('paket').doc(pk.id).collection('soal').doc(q.id),omitId(q))));});
    (obj.hasil||[]).forEach(x=>ops.push(b=>b.set(db.collection('hasil').doc(x.id),omitId(x))));
    (obj.snaps||[]).forEach(x=>ops.push(b=>b.set(db.collection('snaps').doc(x.id),omitId(x))));
    (obj.sesi||[]).forEach(x=>ops.push(b=>b.set(db.collection('sesi').doc(x.id),omitId(x))));(obj.bank||[]).forEach(x=>ops.push(b=>b.set(db.collection('bank').doc(x.id),omitId(x))));(obj.bankSet||[]).forEach(x=>ops.push(b=>b.set(db.collection('bankSet').doc(x.id),omitId(x))));
    if(obj.settings)ops.push(b=>b.set(db.collection('settings').doc('app'),obj.settings,{merge:true}));
    await commitChunks(ops);Quota.clear();toast('Restore selesai ('+ops.length+' dokumen)');backupView();
  };
  $('#pkImport').onclick=async()=>{const f=$('#pkFile').files[0];if(!f)return toast('Pilih file paket','warn');await importPaketFile(f);backupView()};
  $('#bkDelHasil').onclick=async()=>{
    if(!(await confirmBox('Hapus semua hasil ujian? Paket & akun tetap.','Hapus Semua',{title:'Hapus Hasil',icon:'trash',danger:true})))return;
    const all=await db.collection('hasil').get();await commitChunks(all.docs.map(d=>b=>b.delete(d.ref)));Quota.bumpStats();toast('Semua hasil dihapus');backupView();
  };
  $('#bkReset').onclick=async()=>{
    const t=prompt('Ketik RESET untuk menghapus SEMUA data:');if(t!=='RESET')return toast('Dibatalkan','warn');
    for(const c of ['users','mapel','paket','hasil','snaps','sesi','stats']){const all=await db.collection(c).get();for(const d of all.docs){if(c==='paket'){const so=await d.ref.collection('soal').get();await commitChunks(so.docs.map(x=>b=>b.delete(x.ref)));}await d.ref.delete();}}
    await db.collection('settings').doc('app').delete();Quota.clear();toast('Semua data direset');logout();
  };
}
