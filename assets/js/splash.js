// JagatExam SPLASH J10 — asset-prep, progress nyata dari Cache Storage.
                            //==JEG-SPLASH==
                            (function(){
                            'use strict';
                            if(window.__jeSplashV2)return;window.__jeSplashV2=1;
                            var ASSETS=["index.html","a/index.html","g/index.html","s/index.html","icon.svg","assets/css/app.css","assets/css/soal.css","assets/css/editor.css","assets/css/exam.css","assets/css/rtm.css","assets/css/rekap.css","assets/css/bank.css","assets/css/brand.css","assets/css/jagat.css","assets/css/splash2.css","assets/css/login-j7.css","assets/js/version.js","assets/js/icons.js","assets/js/core.js","assets/js/quota.js","assets/js/sync.js","assets/js/u1.js","assets/js/uiplus.js","assets/js/offline.js","assets/js/dashpolish.js","assets/js/modal.js","assets/js/bbcode.js","assets/js/soal.js","assets/js/qrender.js","assets/js/soal-tools.js","assets/js/snap.js","assets/js/prefs.js","assets/js/policy.js","assets/js/exam.js","assets/js/hasil.js","assets/js/analisis.js","assets/js/rekap.js","assets/js/rtm.js","assets/js/pembahasan.js","assets/js/bank.js","assets/js/brand.js","assets/js/splash.js","assets/js/token.js","assets/js/bankmig.js","assets/js/backup.js","a/js/admin.js","a/js/users.js","a/js/mapel.js","a/js/uji.js","g/js/paket.js","g/js/editor.js","g/js/manual.js","g/js/parse.js","g/js/live.js","g/js/guru.js","s/js/siswa.js","o/index.html","o/js/operator.js","assets/js/akses.js"];
                            var KEY='je_brand',DONE='je_sp_done';
                            function cfg(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
                            var B=cfg();
                            var st1=Math.max(500,Math.min(15000,+B.splashStage1Ms||5000));
                            var st2=Math.max(500,Math.min(15000,+B.splashStage2Ms||5000));
                            function el(id){return document.getElementById(id)}
                            function sm(val,fb){var d=document.createElement('div');d.className='jsp-logo';if(!val){d.textContent=fb||'';return d}var v=String(val).trim();if(v.indexOf('<svg')===0){v=v.replace(new RegExp('<script[^>]*>[\\s\\S]*?</script>','gi'),'');d.innerHTML=v;return d}var i=document.createElement('img');i.src=v;i.alt='';i.onerror=function(){d.innerHTML='';d.textContent=fb||''};d.appendChild(i);return d}
                            function initials(){var n=String(B.namaLembaga||'JagatExam').trim(),w=n.split(/\s+/);return((w[0]||'J').charAt(0)+((w[1]||'').charAt(0)||'')).toUpperCase()}
                            function build(){
                            var s=document.createElement('div');s.id='jeSplash';
                            s.innerHTML='<div class="jsp-in"><div class="jsp-stage on" id="jspS1"><div class="jsp-logo" id="jspDev"></div><div class="jsp-nama">JagatExam</div><div class="jsp-tag">The Universe of Examinations Engine</div></div><div class="jsp-stage" id="jspS2"><div class="jsp-logo" id="jspInst"></div><div class="jsp-nama" id="jspNama"></div><div class="jsp-tag" id="jspTag"></div><div class="jsp-meta" id="jspMeta"></div></div><div class="sp2-prog"><div class="sp2-bar"><i id="sp2Bar"></i></div><div class="sp2-lbl" id="sp2Lbl">Menyiapkan…</div></div><div class="sp2-note">Menyiapkan aset agar aplikasi bisa dipakai tanpa internet. (Jika terjadi kendala).</div></div>';
                            document.body.insertBefore(s,document.body.firstChild);
                            el('jspDev').appendChild(sm(B.logoJagat||B.logoOwnerUrl,'JX'));
                            el('jspInst').appendChild(sm(B.logoInstansi||B.logoInstansiUrl,initials()));
                            el('jspNama').textContent=B.namaLembaga||'JagatExam';
                            el('jspTag').textContent=B.tagline||'';
                            el('jspMeta').textContent=[B.alamat,B.tahunAjaran?'T.A. '+B.tahunAjaran:''].filter(Boolean).join(' • ');
                            return s;
                            }
                            var ready=false,prog=0;
                            function setProg(p,lbl){prog=p;var b=el('sp2Bar');if(b)b.style.width=Math.round(p*100)+'%';var l=el('sp2Lbl');if(l)l.textContent=lbl||(p>=1?'Siap dipakai offline':'Menyiapkan aset… '+Math.round(p*100)+'%')}
                            function poll(){
                            if(!('caches' in window)){ready=true;setProg(1,'Siap');return}
                            caches.keys().then(function(ks){var k=null;for(var i=0;i<ks.length;i++){if(ks[i].indexOf('jagatexam-v')===0){k=ks[i];break}}if(!k){setProg(0.05,'Menyiapkan…');return}return caches.open(k).then(function(c){var done=0,total=ASSETS.length||1;return Promise.all(ASSETS.map(function(a){return c.match(a,{ignoreSearch:true}).then(function(r){if(r)done++}).catch(function(){})})).then(function(){var p=done/total;setProg(p);if(done>=total)ready=true})})}).catch(function(){ready=true;setProg(1,'Siap')});
                            }
                            function dismiss(s){try{sessionStorage.setItem(DONE,'1')}catch(e){}s.classList.add('out');setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s)},340)}
                            function start(){
                            if(sessionStorage.getItem(DONE)==='1')return;
                            var s=build();
                            var t0=Date.now();setProg(0,'Menyiapkan…');poll();
                            var piv=setInterval(poll,500);
                            var stage2=false;
                            var iv=setInterval(function(){
                            var e=Date.now()-t0;
                            if(!stage2&&e>=st1){stage2=true;var a=el('jspS1'),b=el('jspS2');if(a)a.classList.remove('on');if(b)b.classList.add('on')}
                            var minOk=e>=(st1+st2);
                            if((minOk&&ready)||e>=20000){clearInterval(iv);clearInterval(piv);setProg(1,'Siap dipakai offline');dismiss(s)}
                            },100);
                            }
                            if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
                            })();
                            