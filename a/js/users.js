/* Admin: CRUD guru/siswa + import massal siswa (semua operasi nyata ke Firestore) */
async function usersView(role){
  const LBL={siswa:'Siswa',guru:'Guru',operator:'Operator',admin:'Admin'};const isS=role==='siswa',label=LBL[role]||'Guru';if(role==='admin'&&(!Sess.get()||Sess.get().role!=='admin'))return toast('Hanya developer yang mengelola akun developer','err');
  const st=await appSettings();const pinMin=st.pinMin||4;
  const genPin=()=>{const n=Math.max(6,pinMin);let p='';for(let i=0;i<n;i++)p+=Math.floor(Math.random()*10);return p};
  let editId=null;
  const sn=await db.collection('users').where('role','==',role).get();
  let us=sn.docs.map(d=>({id:d.id,...d.data()}));
  const sortUs=()=>us.sort((a,b)=>isS?((a.kelas||'').localeCompare(b.kelas||'')||a.id.localeCompare(b.id)):a.id.localeCompare(b.id));
  sortUs();
  $('#view').innerHTML='<h1 class="ptitle">Kelola '+label+'</h1>'+
  '<div class="card"><h3 id="uFormTitle">'+I('plus')+' Tambah '+label+'</h3><form id="fUser" class="grid2">'+
  '<label class="field"><span>ID (huruf kecil/angka/._-)</span><input class="input" id="uId" autocapitalize="none" spellcheck="false" required></label>'+
  '<label class="field"><span>Nama Lengkap</span><input class="input" id="uNama" required></label>'+
  (isS?'<label class="field"><span>Kelas</span><input class="input" id="uKelas" list="dlKelas" placeholder="mis. XII IPA 1"><datalist id="dlKelas"></datalist></label><label class="field"><span>NIS</span><input class="input" id="uNIS" placeholder="Nomor Induk Sekolah"></label><label class="field"><span>NISN</span><input class="input" id="uNISN" placeholder="10 digit" maxlength="10"></label><label class="field"><span>Tempat Lahir</span><input class="input" id="uTempatLahir" placeholder="mis. Tuban"></label><label class="field"><span>Tanggal Lahir</span><input class="input" id="uTglLahir" type="date"></label><label class="field"><span>Jenis Kelamin</span><select class="input" id="uGender"><option value="">— pilih —</option><option>Laki-laki</option><option>Perempuan</option></select></label>':'')+
  '<label class="field"><span>PIN ('+pinMin+'–8 digit)</span><div class="pinwrap"><input class="input" id="uPin" inputmode="numeric"><button type="button" class="btn ghost" id="uAuto">'+I('refresh',16)+' Acak</button></div></label>'+
  '<div class="row"><button class="btn pri" id="uSave">'+I('save')+' Simpan</button><button type="button" class="btn ghost" id="uCancel" hidden>Batal Edit</button></div>'+
  '</form></div>'+
  (isS?'<div class="card"><h3>'+I('upload')+' Import Massal Siswa</h3><p class="mut">Satu siswa per baris: <code>id;nama;kelas</code> — PIN otomatis dibuatkan.</p>'+
  '<textarea class="input mono" id="bulk" rows="4" placeholder="andi01;Andi Saputra;XII IPA 1&#10;budi02;Budi Raharjo;XII IPA 1"></textarea>'+
  '<div class="row" style="margin-top:8px"><button class="btn pri" id="bGo">'+I('upload')+' Import</button></div><div id="bOut"></div></div>':'')+
  '<div class="card"><div class="row spread"><h3>'+I('list')+' Daftar '+label+' (<span id="uCount">'+us.length+'</span>)</h3>'+
  '<div class="row">'+(isS?'<select class="input" id="uKelasF" style="max-width:150px"></select>':'')+'<input class="input srch" id="uSrch" placeholder="Cari…"></div></div>'+
  '<div class="tblwrap"><table class="tbl"><thead><tr><th>ID</th><th>Nama</th>'+(isS?'<th>Kelas</th><th>NIS</th><th>NISN</th>':'')+'<th>Status</th><th>Aksi</th></tr></thead><tbody id="uBody"></tbody></table></div></div>';
  const drawRows=()=>{
    const q=($('#uSrch').value||'').toLowerCase();
    const kf=isS?($('#uKelasF').value||''):'';
    if(isS){
      const kelasSet=[...new Set(us.map(u=>u.kelas).filter(Boolean))].sort();
      $('#dlKelas').innerHTML=kelasSet.map(k=>'<option value="'+esc(k)+'">').join('');
      const prev=$('#uKelasF').value;
      $('#uKelasF').innerHTML='<option value="">Semua kelas</option>'+kelasSet.map(k=>'<option value="'+esc(k)+'"'+(k===prev?' selected':'')+'>'+esc(k)+'</option>').join('');
    }
    const rows=us.filter(u=>(!q||u.id.includes(q)||(u.nama||'').toLowerCase().includes(q)||(u.kelas||'').toLowerCase().includes(q))&&(!kf||u.kelas===kf));
    $('#uCount').textContent=us.length;
    $('#uBody').innerHTML=rows.length?rows.map(u=>'<tr><td class="mono">'+esc(u.id)+'</td><td><b>'+esc(u.nama)+'</b>'+(u.demo?' <span class="badge b-warn">demo</span>':'')+'</td>'+(isS?'<td>'+esc(u.kelas||'-')+'</td><td class="mono">'+esc(u.nis||'-')+'</td><td class="mono">'+esc(u.nisn||'-')+'</td>':'')+
    '<td>'+(u.aktif===false?'<span class="badge b-err">Nonaktif</span>':'<span class="badge b-ok">Aktif</span>')+'</td>'+
    '<td><div class="sact">'+
    '<button class="ibtn" data-a="edit" data-id="'+u.id+'" title="Edit">'+I('edit',16)+'</button>'+
    '<button class="ibtn" data-a="pin" data-id="'+u.id+'" title="Reset PIN">'+I('key',16)+'</button>'+
    '<button class="ibtn" data-a="aktif" data-id="'+u.id+'" title="Aktif/Nonaktif">'+I(u.aktif===false?'check':'x',16)+'</button>'+
    '<button class="ibtn" data-a="del" data-id="'+u.id+'" title="Hapus">'+I('trash',16)+'</button>'+
    '</div></td></tr>').join(''):'<tr><td colspan="5" class="empty">Tidak ada data.</td></tr>';
    $$('#uBody button').forEach(b=>b.onclick=()=>action(b.dataset.a,b.dataset.id));
  };
  const resetForm=()=>{editId=null;$('#uFormTitle').innerHTML=I('plus')+' Tambah '+label;$('#uId').disabled=false;$('#fUser').reset();$('#uPin').placeholder='';$('#uCancel').hidden=true};
  const action=async(a,id)=>{
    const u=us.find(x=>x.id===id);
    if(a==='edit'){
      editId=id;$('#uFormTitle').innerHTML=I('edit')+' Edit '+label+': '+esc(id);
      $('#uId').value=id;$('#uId').disabled=true;$('#uNama').value=u.nama||'';
      if(isS){$('#uKelas').value=u.kelas||'';$('#uNIS').value=u.nis||'';$('#uNISN').value=u.nisn||'';$('#uTempatLahir').value=u.tempatLahir||'';$('#uTglLahir').value=u.tglLahir||'';$('#uGender').value=u.gender||''}
      $('#uPin').value='';$('#uPin').placeholder='kosongkan jika PIN tetap';
      $('#uCancel').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
    }
    if(a==='pin'){
      const pin=genPin();
      if(await confirmBox('PIN baru untuk <b>'+esc(id)+'</b>:<br><b class="mono big">'+pin+'</b><br><span class="mut">Tampil sekali ini — catat & berikan ke yang bersangkutan.</span>','Simpan PIN')){
        const salt=randHex(8);
        await db.collection('users').doc(id).update({salt,pinHash:hashPin(salt,pin)});
        toast('PIN direset');
      }
    }
    if(a==='aktif'){await db.collection('users').doc(id).update({aktif:u.aktif===false});u.aktif=u.aktif===false?true:false;drawRows();toast('Status diubah')}
    if(a==='del'){
      if(await confirmBox('Hapus '+label.toLowerCase()+' <b>'+esc(id)+'</b>?<br><span class="mut">Data hasil ujian tetap tersimpan.</span>','Hapus')){
        await db.collection('users').doc(id).delete();
        us=us.filter(x=>x.id!==id);drawRows();toast('Dihapus');
      }
    }
  };
  $('#uAuto').onclick=()=>{$('#uPin').value=genPin()};
  $('#uCancel').onclick=resetForm;
  $('#uSrch').oninput=debounce(drawRows,200);
  if(isS)$('#uKelasF').onchange=drawRows;
  $('#fUser').onsubmit=async e=>{
    e.preventDefault();
    const id=editId||$('#uId').value.trim().toLowerCase();
    const nama=$('#uNama').value.trim();
    const kelas=isS?$('#uKelas').value.trim():'';const nis=isS?$('#uNIS').value.trim():'';const nisn=isS?$('#uNISN').value.trim():'';const tempatLahir=isS?$('#uTempatLahir').value.trim():'';const tglLahir=isS?$('#uTglLahir').value:'';const gender=isS?$('#uGender').value:'';
    const pin=$('#uPin').value;
    if(!validId(id))return toast('ID tidak valid (3–24, huruf kecil/angka/._-)','err');
    if(!nama)return toast('Nama wajib diisi','err');
    if(pin&&!validPinLen(pin,pinMin))return toast('PIN harus '+pinMin+'–8 digit angka','err');
    const __ub=$('#uSave');if(__ub.dataset._busy)return;setBusy(__ub,true,'Menyimpan…');
    try{
      const ref=db.collection('users').doc(id);
      if(editId){
        const up={nama};if(isS){up.kelas=kelas;up.nis=nis;up.nisn=nisn;up.tempatLahir=tempatLahir;up.tglLahir=tglLahir||undefined;up.gender=gender||undefined}
        if(pin){const salt=randHex(8);up.salt=salt;up.pinHash=hashPin(salt,pin)}
        await ref.update(up);
        const i=us.findIndex(x=>x.id===id);if(i>=0)us[i]={...us[i],...up};
        toast('Data diperbarui');
      }else{
        if(!pin)return toast('PIN wajib untuk akun baru','err');
        const cek=await ref.get();
        if(cek.exists)return toast('ID sudah dipakai','err');
        const salt=randHex(8);
        const data={role,nama,kelas,nis,nisn,tempatLahir,tglLahir:tglLahir||undefined,gender:gender||undefined,pinHash:hashPin(salt,pin),salt,aktif:true,createdAt:Date.now(),createdBy:Sess.get().id};
        await ref.set(data);
        us.push({id,...data});sortUs();
        toast(label+' dibuat: '+id+' / PIN '+pin);
      }
      resetForm();drawRows();
    }catch(err){toast(err.message||'Gagal','err')}finally{setBusy(__ub,false)}
    setBusy(__ub,false);
  };
  if(isS)$('#bGo').onclick=async()=>{
    const lines=$('#bulk').value.split('\n').map(l=>l.trim()).filter(Boolean);
    if(!lines.length)return toast('Isi dulu daftar siswanya','err');
    const __bb=$('#bGo');if(__bb.dataset._busy)return;setBusy(__bb,true,'Mengimpor…');
    try{
      const existing=new Set((await db.collection('users').get()).docs.map(d=>d.id));
      const batch=db.batch(),made=[],skip=[];
      for(const ln of lines){
        const parts=ln.split(/[;,]/).map(x=>(x||'').trim());
        const id=(parts[0]||'').toLowerCase(),nama=parts[1]||'',kelas=parts[2]||'',nis=parts[3]||'',nisn=parts[4]||'',tempatLahir=parts[5]||'',tglLahir=parts[6]||'',gender=parts[7]||'';
        if(!validId(id)||!nama){skip.push(ln+' → format salah');continue}
        if(existing.has(id)){skip.push(id+' → sudah ada');continue}
        existing.add(id);
        const pin=genPin(),salt=randHex(8);
        const data={role:'siswa',nama,kelas,pinHash:hashPin(salt,pin),salt,aktif:true,createdAt:Date.now(),createdBy:Sess.get().id};
        batch.set(db.collection('users').doc(id),data);
        made.push({id,nama,kelas,nis,nisn,pin});
      }
      if(made.length){
        await batch.commit();
        made.forEach(m=>us.push({id:m.id,nama:m.nama,kelas:m.kelas,aktif:true}));
        sortUs();drawRows();
        const txt=made.map(m=>[m.id,m.nama,m.kelas,m.nis,m.nisn,m.pin].join(';')).join('\n');
        $('#bOut').innerHTML='<div class="card okbox" style="margin-top:10px"><b>'+made.length+' siswa dibuat.</b> PIN hanya ditampilkan sekali ini:'+
        '<pre class="mono">'+esc(txt)+'</pre><div class="row"><button type="button" class="btn ghost" id="bCopy">'+I('copy',16)+' Salin</button><button type="button" class="btn ghost" id="bDl">'+I('download',16)+' Unduh .txt</button></div></div>'+
        (skip.length?'<div class="card err" style="margin-top:8px"><b>Dilewati:</b><br>'+skip.map(esc).join('<br>')+'</div>':'');
        $('#bCopy').onclick=()=>copyText(txt);
        $('#bDl').onclick=()=>download('siswa-baru.txt','id;nama;kelas;nis;nisn;pin\n'+txt);
        $('#bulk').value='';
      }else{$('#bOut').innerHTML='<div class="card err" style="margin-top:8px">Tidak ada yang diimpor.<br>'+skip.map(esc).join('<br>')+'</div>'}
    }catch(err){toast(err.message||'Import gagal','err')}finally{setBusy(__bb,false)}
    setBusy(__bb,false);
  };
  drawRows();
}
