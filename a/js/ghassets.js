/* J48 — Aset Soal via GitHub API. Config+token di Firestore settings/gh (admin saja yg lihat/edit token).
Upload: admin+operator (gambar auto-WebP, cap 1MB pasca-konversi). Folder per mapel. Guru: read-only. Hapus metadata: admin.
Catatan keamanan: token dipakai di browser pengunggah; operator tidak melihat nilainya di UI, tetapi secara teknis token melewati perangkatnya saat upload (obscurity, bukan kerahasiaan mutlak). */
(function(){
'use strict';
if(window.__jeGH)return;window.__jeGH=1;
var CAP=1024*1024;
var SB=window.setBusy||function(b,on,l){if(!b)return;if(on){b.disabled=true;b._ghh=b.innerHTML;b.innerHTML='⏳ '+(l||'Memproses…')}else{b.disabled=false;if(b._ghh)b.innerHTML=b._ghh}};
function obf(t){try{return btoa(encodeURIComponent(t))}catch(e){return ''}}
function deobf(s){try{return decodeURIComponent(atob(s))}catch(e){return ''}}
function loadCfg(){return db.collection('settings').doc('gh').get().then(function(d){if(!d.exists)return null;var x=d.data()||{};return {owner:x.owner||'',repo:x.repo||'',branch:x.branch||'main',folder:x.folder||'assets/soal',token:deobf(x.tokenObf||'')}}).catch(function(){return null})}
function slug(n){return String(n||'').replace(/\.[^.]+$/,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-+|-+$/g,'').toLowerCase().slice(0,40)||'aset'}
function imgToWebp(file){return new Promise(function(res,rej){var url=URL.createObjectURL(file);var im=new Image();im.onload=function(){try{var max=1600;var w=im.naturalWidth||800,h=im.naturalHeight||600;var sc=Math.min(1,max/Math.max(w,h));var cw=Math.max(1,Math.round(w*sc)),ch=Math.max(1,Math.round(h*sc));var c=document.createElement('canvas');c.width=cw;c.height=ch;var cx=c.getContext('2d');cx.drawImage(im,0,0,cw,ch);URL.revokeObjectURL(url);c.toBlob(function(b){if(b&&b.type==='image/webp')res(b);else res(file)},'image/webp',0.82)}catch(e){URL.revokeObjectURL(url);rej(e)}};im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('Gagal membaca gambar'))};im.src=url})}
function readB64(blob){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(String(fr.result).split(',')[1]||'')};fr.onerror=function(){rej(new Error('Gagal membaca berkas'))};fr.readAsDataURL(blob)})}
function urls(cfg,path){return {raw:'https://raw.githubusercontent.com/'+cfg.owner+'/'+cfg.repo+'/'+cfg.branch+'/'+path,jsd:'https://cdn.jsdelivr.net/gh/'+cfg.owner+'/'+cfg.repo+'@'+cfg.branch+'/'+path}}
async function ghPut(cfg,path,b64,msg){var r=await fetch('https://api.github.com/repos/'+cfg.owner+'/'+cfg.repo+'/contents/'+path,{method:'PUT',headers:{'Authorization':'Bearer '+cfg.token,'Accept':'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:msg,content:b64})});if(!r.ok){var j={};try{j=await r.json()}catch(e){}throw new Error((j&&j.message)||('GitHub HTTP '+r.status))}return await r.json()}
function renderCfg(cfg){
var c=cfg||{owner:'',repo:'',branch:'main',folder:'assets/soal',token:''};
$('#ghCfg').innerHTML='<div class="card"><h3>'+I('lock',18)+' Kunci API GitHub (khusus admin)</h3><p class="mut" style="margin:-4px 0 8px">Token disimpan tersembunyi di Firestore; operator memakai tanpa melihat nilainya. Gunakan PAT fine-grained izin <b>contents: write</b> pada repo tujuan.</p><div class="grid2"><label class="field"><span>Owner</span><input class="input" id="ghOwner" value="'+esc(c.owner)+'" placeholder="username"></label><label class="field"><span>Repo</span><input class="input" id="ghRepo" value="'+esc(c.repo)+'" placeholder="nama-repo"></label><label class="field"><span>Branch</span><input class="input" id="ghBranch" value="'+esc(c.branch)+'"></label><label class="field"><span>Folder dasar</span><input class="input" id="ghFolder" value="'+esc(c.folder)+'"></label></div><label class="field"><span>Token PAT</span><div class="pinwrap"><input class="input" id="ghToken" type="password" placeholder="kosongkan bila tidak mengubah"><button type="button" class="ibtn" id="ghEye">'+I('eye')+'</button></div></label><div class="row"><button class="btn pri" id="ghSaveCfg">'+I('save')+' Simpan Konfigurasi</button></div></div>';
$('#ghEye').onclick=function(){var t=$('#ghToken');t.type=t.type==='password'?'text':'password'};
$('#ghSaveCfg').onclick=async function(){var b=this;SB(b,true,'Menyimpan…');try{var owner=$('#ghOwner').value.trim(),repo=$('#ghRepo').value.trim();if(!owner||!repo)return toast('Owner & repo wajib','err');var nt=$('#ghToken').value.trim();var data={owner:owner,repo:repo,branch:$('#ghBranch').value.trim()||'main',folder:$('#ghFolder').value.trim()||'assets/soal',updatedAt:Date.now(),by:(Sess.get()||{}).id||''};if(nt)data.tokenObf=obf(nt);await db.collection('settings').doc('gh').set(data,{merge:true});toast('Konfigurasi GitHub disimpan');ghView()}catch(e){toast(e.message||'Gagal','err')}finally{SB(b,false)}};
}
function renderUp(cfg){
$('#ghUp').innerHTML='<div class="card"><h3>'+I('upload',18)+' Unggah Aset</h3><div class="grid2"><label class="field"><span>Mapel (folder)</span><select class="input" id="ghMapel"></select></label><label class="field"><span>Berkas (gambar auto-WebP; maks 1 MB)</span><input class="input" id="ghFile" type="file" accept="image/*,audio/*,video/*,.pdf"></label></div><label class="field"><span>Keterangan (opsional)</span><input class="input" id="ghCap" placeholder="mis. diagram fotosintesis"></label><div class="row"><button class="btn pri" id="ghGo">'+I('upload')+' Unggah ke GitHub</button></div><div id="ghOut"></div></div>';
mapelList().then(function(ms){var el=$('#ghMapel');if(el)el.innerHTML=ms.map(function(m){return '<option value="'+esc(m.id)+'">'+esc(m.nama)+'</option>'}).join('')}).catch(function(){});
$('#ghGo').onclick=async function(){var b=this;var f=$('#ghFile').files[0];if(!f)return toast('Pilih berkas dulu','err');if(!cfg||!cfg.owner||!cfg.token)return toast('Konfigurasi GitHub belum lengkap','err');var mid=$('#ghMapel').value||'umum';SB(b,true,'Mengunggah…');try{
var blob=f;var ext=(f.name.match(/\.[^.]+$/)||[''])[0].toLowerCase();var isImg=/^image\//.test(f.type);
if(isImg){blob=await imgToWebp(f);ext='.webp'}
if(blob.size>CAP)return toast('Setelah konversi masih >1 MB — perkecil dulu','err');
var b64=await readB64(blob);
var path=cfg.folder+'/'+mid+'/'+Date.now()+'-'+slug(f.name)+ext;
await ghPut(cfg,path,b64,'JagatExam asset '+mid+' '+slug(f.name));
var u=urls(cfg,path);
await db.collection('ghassets').add({name:slug(f.name)+ext,mapel:mid,path:path,raw:u.raw,jsd:u.jsd,type:isImg?'image':(/^audio/.test(f.type)?'audio':(/^video/.test(f.type)?'video':'file')),size:blob.size,cap:$('#ghCap').value.trim(),by:(Sess.get()||{}).nama||'',byId:(Sess.get()||{}).id||'',createdAt:Date.now()});
$('#ghOut').innerHTML='<div class="card okbox" style="margin-top:8px">'+I('check',16)+' Terunggah. Link siap disalin di daftar bawah.</div>';
$('#ghFile').value='';$('#ghCap').value='';renderList((Sess.get()||{}).role);
}catch(e){toast(e.message||'Gagal unggah','err')}finally{SB(b,false)}};
}
function renderList(role){
db.collection('ghassets').get().then(function(sn){var rows=sn.docs.map(function(d){var o={id:d.id};var dd=d.data();for(var k in dd)o[k]=dd[k];return o}).sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)});
var ms={};
function paint(){
$('#ghList').innerHTML='<div class="card"><div class="row spread"><h3>'+I('list',18)+' Aset Tersedia ('+rows.length+')</h3></div>'+
(rows.length?rows.map(function(r){var pv=r.type==='image'?'<img src="'+esc(r.jsd)+'" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:8px">':'<span class="chip">'+I(r.type==='audio'?'volume':r.type==='video'?'play':'image',18)+' '+r.type+'</span>';
return '<div class="row spread" style="padding:8px 0;border-bottom:1px solid var(--line)">'+pv+'<div style="flex:1;min-width:0;margin:0 10px"><b>'+esc(r.name)+'</b><div class="mut">'+esc(ms[r.mapel]||r.mapel)+' • '+(r.size?Math.round(r.size/1024)+' KB':'-')+' • '+esc(r.by||'')+' • '+tgl(r.createdAt||0)+'</div>'+(r.cap?'<div class="mut">'+esc(r.cap)+'</div>':'')+'</div><div class="row"><button class="btn ghost" data-c="'+esc(r.jsd)+'" title="Salin jsDelivr (CDN)">'+I('copy',16)+'</button><button class="btn ghost" data-c="'+esc(r.raw)+'" title="Salin raw">'+I('download',16)+'</button>'+(role==='admin'?'<button class="btn danger" data-d="'+esc(r.id)+'" title="Hapus metadata">'+I('trash',16)+'</button>':'')+'</div></div>'}).join(''):'<p class="mut">Belum ada aset.</p>')+'</div>';
$('#ghList').querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){copyText(b.dataset.c)}});
$('#ghList').querySelectorAll('[data-d]').forEach(function(b){b.onclick=async function(){if(await confirmBox('Hapus metadata aset ini? File di GitHub tetap ada.','Hapus',{title:'Hapus Metadata',icon:'trash',danger:true})){await db.collection('ghassets').doc(b.dataset.d).delete();toast('Metadata dihapus');renderList(role)}}});
}
mapelList().then(function(m){m.forEach(function(x){ms[x.id]=x.nama});paint()}).catch(function(){paint()});
}).catch(function(e){$('#ghList').innerHTML='<div class="card err">'+I('alert',16)+' '+esc(e.message||e)+'</div>'});
}
async function ghView(){
var s=Sess.get();if(!s)return;
var cfg=await loadCfg();
$('#view').innerHTML='<h1 class="ptitle">'+I('image',22)+' Aset Soal (Gambar,Audio, Video)</h1><div id="ghCfg"></div><div id="ghUp"></div><div id="ghList"><div class="card empty">Memuat…</div></div>';
if(s.role==='admin')renderCfg(cfg);
else if(!cfg||!cfg.owner)$('#ghCfg').innerHTML='<div class="card err">'+I('alert',16)+' Konfigurasi GBackend belum disiapkan Sistem.</div>';
if(s.role==='admin'||s.role==='operator')renderUp(cfg);
renderList(s.role);
}
function appendMenu(){var ml=document.querySelector('.menu-list');if(!ml)return;if(ml.querySelector('a[href="#/ghassets"]'))return;var a=document.createElement('a');a.href='#/ghassets';a.innerHTML=I('image')+' Aset Soal (Gambar,Audio, Video)';ml.appendChild(a)}
function hookRoutes(){
if(typeof Router==='undefined'||!Router||!Router.routes)return;
if(!Router.routes.ghassets)Router.routes.ghassets=function(){return ghView()};
var om=Router.routes.menu;
if(om&&!om.__gh){var w=function(){return Promise.resolve(om.apply(this,arguments)).then(function(){appendMenu()})};w.__gh=1;Router.routes.menu=w}
}
hookRoutes();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookRoutes);
setTimeout(hookRoutes,0);
setTimeout(hookRoutes,400);
})();
