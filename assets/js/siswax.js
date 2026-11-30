// JagatExam SISWAX v5 (J22c) — fullscreen + warning merah + rapihkan dash siswa + kelas di header.
                                                //==JEG-SISWAX5==
                                                (function(){
                                                'use strict';
                                                if(window.__jeSiswaX5)return;window.__jeSiswaX5=1;
                                                function isSiswa(){var s=window.Sess&&Sess.get();return !!s&&s.role==='siswa'}
                                                function inExam(){return !!document.querySelector('#view .exam')}
                                                var fsArmed=true;
                                                function firstFS(){if(!fsArmed||!isSiswa())return;fsArmed=false;try{var el=document.documentElement;if(el.requestFullscreen&&!document.fullscreenElement)el.requestFullscreen().catch(function(){})}catch(e){}}
                                                document.addEventListener('click',firstFS,{capture:true,once:true});
                                                document.addEventListener('pointerdown',firstFS,{capture:true,once:true});
                                                if(typeof Exam!=='undefined'&&Exam&&Exam.start&&!Exam.start.__sxg){var _es=Exam.start.bind(Exam);Exam.start=function(paket,soal,ctx){try{window.__jeTabGate=!!(paket&&paket.mode!=='latihan'&&paket.tabWarn)}catch(e){window.__jeTabGate=false}return _es(paket,soal,ctx)};Exam.start.__sxg=1}
var tabN=0,pending=false;
                                                function redWarn(){var o=document.createElement('div');o.className='sx-warn-overlay';o.innerHTML='<div class="sx-warn" role="alertdialog" aria-modal="true"><div class="sx-warn-ic">'+I('alert',34)+'</div><h3>Peringatan Pelanggaran</h3><p>Kamu berpindah tab / aplikasi saat ujian berlangsung.</p><p class="sx-warn-count">Kejadian tercatat: <b>'+tabN+'</b></p><p class="sx-warn-sub">Tetap berada di halaman ujian sampai selesai. Pelanggaran ini tercatat pada hasil ujian.</p><button class="btn sx-warn-btn" id="sxWarnOk">Saya mengerti</button></div>';document.body.appendChild(o);var b=document.getElementById('sxWarnOk');if(b)b.onclick=function(){if(o.parentNode)o.parentNode.removeChild(o)}}
                                                document.addEventListener('visibilitychange',function(){if(!isSiswa()||!inExam()||!window.__jeTabGate)return;if(document.hidden){tabN++;pending=true}else if(pending){pending=false;redWarn()}});
                                                function tidy(){
                                                if(!isSiswa())return;
                                                var s=Sess.get();
                                                var tb=document.querySelector('.topbar .brand span');
                                                if(tb&&s){var want='Kelas : '+(s.kelas||'-');if(tb.textContent!==want)tb.textContent=want}
                                                var hh=(location.hash||'#/dashboard').slice(2).split('/')[0];
                                                if(hh&&hh!=='dashboard')return;
                                                var v=document.getElementById('view');if(!v)return;
                                                var h1=v.querySelector('h1.ptitle');
                                                if(h1&&/^Halo,/.test((h1.textContent||'').trim())){
                                                var p=h1.nextElementSibling;
                                                if(p&&p.tagName==='P'&&p.parentNode)p.parentNode.removeChild(p);
                                                if(h1.parentNode)h1.parentNode.removeChild(h1);
                                                }
                                                }
                                                var raf=null;function schedule(){if(raf)return;raf=requestAnimationFrame(function(){raf=null;try{tidy()}catch(e){}})}
                                                if(typeof MutationObserver!=='undefined'){
                                                var v0=document.getElementById('view');if(v0)new MutationObserver(schedule).observe(v0,{childList:true,subtree:true});
                                                var t0=document.querySelector('.topbar');if(t0)new MutationObserver(schedule).observe(t0,{childList:true,subtree:true,characterData:true});
                                                }
                                                if(typeof Router!=='undefined'&&Router.run&&!Router.run.__sx5){var or=Router.run.bind(Router);var wr=function(){var p=or();return Promise.resolve(p).then(schedule)};wr.__sx5=1;Router.run=wr}
                                                schedule();
                                                })();
                                                