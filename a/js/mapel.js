/* Admin: CRUD mapel + lengkapi default TKA */
async function mapelView(){
  let editK=null;
  let ms=await mapelList();
  $('#view').innerHTML='<h1 class="ptitle">Mata Pelajaran</h1>'+
  '<div class="card"><h3 id="mTitle">'+I('plus')+' Tambah Mapel</h3><form id="fMapel" class="grid2">'+
  '<label class="field"><span>Kode (huruf kecil, 2–12)</span><input class="input" id="mKode" autocapitalize="none" placeholder="mis. inf" required></label>'+
  '<label class="field"><span>Nama Mapel</span><input class="input" id="mNama" required></label>'+
  '<label class="field"><span>Kelompok</span><select class="input" id="mWajib"><option value="0">Pilihan</option><option value="1">Wajib</option></select></label>'+
  '<label class="field"><span>Urutan</span><input class="input" id="mUrut" type="number" value="99"></label>'+
  '<div class="row"><button class="btn pri">'+I('save')+' Simpan</button><button type="button" class="btn ghost" id="mCancel" hidden>Batal</button>'+
  '<button type="button" class="btn ghost" id="mSeed">'+I('download')+' Lengkapi Default TKA</button></div></form></div>'+
  '<div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Kode</th><th>Nama</th><th>Kelompok</th><th>Urutan</th><th>Aksi</th></tr></thead><tbody id="mBody"></tbody></table></div></div>';
  const draw=()=>{
    $('#mBody').innerHTML=ms.length?ms.map(m=>'<tr><td class="mono">'+esc(m.id)+'</td><td><b>'+esc(m.nama)+'</b></td><td>'+(m.wajib?'<span class="badge b-pri">Wajib</span>':'<span class="badge">Pilihan</span>')+'</td><td>'+(m.urutan||0)+'</td>'+
    '<td><div class="sact"><button class="ibtn" data-a="e" data-id="'+m.id+'">'+I('edit',16)+'</button><button class="ibtn" data-a="d" data-id="'+m.id+'">'+I('trash',16)+'</button></div></td></tr>').join(''):'<tr><td colspan="5" class="empty">Belum ada mapel.</td></tr>';
    $$('#mBody button').forEach(b=>b.onclick=async()=>{
      const m=ms.find(x=>x.id===b.dataset.id);
      if(b.dataset.a==='e'){editK=m.id;$('#mTitle').innerHTML=I('edit')+' Edit: '+esc(m.id);$('#mKode').value=m.id;$('#mKode').disabled=true;$('#mNama').value=m.nama;$('#mWajib').value=m.wajib?'1':'0';$('#mUrut').value=m.urutan||0;$('#mCancel').hidden=false;window.scrollTo({top:0,behavior:'smooth'})}
      else if(await confirmBox('Hapus mapel <b>'+esc(m.nama)+'</b>?<br><span class="mut">Paket yang memakai mapel ini tidak ikut terhapus.</span>','Hapus')){
        await db.collection('mapel').doc(m.id).delete();ms=ms.filter(x=>x.id!==m.id);draw();toast('Dihapus');
      }
    });
  };
  $('#mCancel').onclick=()=>{editK=null;$('#mKode').disabled=false;$('#fMapel').reset();$('#mTitle').innerHTML=I('plus')+' Tambah Mapel';$('#mCancel').hidden=true};
  $('#fMapel').onsubmit=async e=>{
    e.preventDefault();
    const kode=editK||$('#mKode').value.trim().toLowerCase();
    if(!/^[a-z0-9-]{2,12}$/.test(kode))return toast('Kode: 2–12 huruf kecil/angka/-','err');
    const data={nama:$('#mNama').value.trim(),wajib:$('#mWajib').value==='1',urutan:+$('#mUrut').value||0};
    if(!data.nama)return toast('Nama mapel wajib','err');
    await db.collection('mapel').doc(kode).set(data,{merge:true});
    ms=await mapelList();$('#mCancel').click();draw();toast('Mapel disimpan');
  };
  $('#mSeed').onclick=async()=>{
    const ada=new Set(ms.map(m=>m.id));
    const kurang=MAPEL_DEFAULT.filter(m=>!ada.has(m[0]));
    if(!kurang.length)return toast('Semua mapel default sudah ada','warn');
    const batch=db.batch();
    kurang.forEach(m=>batch.set(db.collection('mapel').doc(m[0]),{nama:m[1],wajib:m[2],urutan:m[3]}));
    await batch.commit();
    ms=await mapelList();draw();toast(kurang.length+' mapel default ditambahkan');
  };
  draw();
}
