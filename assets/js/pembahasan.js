// JagatExam PEMBv2: penunjuk jawaban siswa di pembahasan (manual).
// Tidak mengubah qrender/hasil/exam. Hanya membungkus Exam.result.
// Label disuntik lewat observer #view saat .qopt.rv muncul (setelah klik).
(function(){
if(window.__jePemb)return;
function tryWrap(){
if(typeof Exam==='undefined'||!Exam||typeof Exam.result!=='function'||Exam.result.__jePemb)return;
var orig=Exam.result;
function scan(view){
if(!view)return;
var opts=view.querySelectorAll('.qopt.rv');
for(var i=0;i<opts.length;i++){
var o=opts[i];if(o.__jeLbl)continue;o.__jeLbl=1;
var sel=o.classList.contains('sel'),ok=o.classList.contains('ok');
var txt='',cls='';
if(sel&&ok){txt='Jawaban Anda · Benar';cls='jb'}
else if(sel){txt='Jawaban Anda · Salah';cls='jx'}
else if(ok){txt='Kunci Benar';cls='jk'}
if(!txt)continue;
var s=document.createElement('span');s.className='je-lbl '+cls;s.textContent=txt;o.appendChild(s);
}
var rvs=view.querySelectorAll('.rvline');
for(var j=0;j<rvs.length;j++){
var r=rvs[j];
var isErr=r.classList.contains('tx-err'),isOk=r.classList.contains('tx-ok');
if(!isErr&&!isOk)continue;
if(r.__jeDot)continue;r.__jeDot=1;
var d=document.createElement('span');d.className='je-dot '+(isErr?'err':'ok');
r.insertBefore(d,r.firstChild);
}
if(!view.__jeLeg){
var fq=view.querySelector('.qcard');
if(fq){
var l=document.createElement('div');l.className='je-legend';
l.innerHTML='<span><i class="ld jb"></i>Jawaban Anda (Benar)</span><span><i class="ld jx"></i>Jawaban Anda (Salah)</span><span><i class="ld jk"></i>Kunci Benar</span>';
view.insertBefore(l,fq);view.__jeLeg=1;
}
}
}
function attach(view){
if(!view||view.__jeObs)return;view.__jeObs=1;
var raf=0;
var mo=new MutationObserver(function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;scan(view)})});
mo.observe(view,{childList:true,subtree:true});
}
Exam.result=function(data,paket,soal,ctx){
ctx=ctx||{};
var r=orig.call(Exam,data,paket,soal,ctx);
try{var view=document.getElementById('view');if(view){scan(view);attach(view)}}catch(e){}
return r;
};
Exam.result.__jePemb=1;
window.__jePemb=1;
}
tryWrap();
if(!window.__jePemb){document.addEventListener('DOMContentLoaded',tryWrap);setTimeout(tryWrap,300)}
})();
