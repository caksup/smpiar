// JagatExam ADMINX J19 — panel admin = kontrol developer murni, tanpa identitas lembaga.
    //==JEG-ADMINX==
    (function(){
    'use strict';
    if(window.__jeAdminX)return;window.__jeAdminX=1;
    function isAdmin(){return window.PANEL==='a'}
    function debrand(){
    if(!isAdmin())return;
    var B=(window.Brand&&Brand.get)?Brand.get():{};
    var tb=document.querySelector('.topbar .brand');
    if(tb){
    var b=tb.querySelector('b');if(b&&b.textContent!=='JagatExam')b.textContent='JagatExam';
    var sub=tb.querySelector('span');if(sub&&/Panel/i.test(sub.textContent||''))sub.textContent='Kontrol Developer';
    var lg=tb.querySelector('img.jb-logo');if(lg&&!lg.dataset.jeDev){lg.dataset.jeDev='1';var mk=document.createElement('span');mk.className='adx-mark sm';mk.textContent='JE';if(lg.parentNode)lg.parentNode.replaceChild(mk,lg);}
    }
    var lb=document.querySelector('.login-brand');
    if(lb&&!lb.dataset.jeDev){lb.dataset.jeDev='1';
    var logos=lb.querySelectorAll('.login-logo');if(logos[1]&&logos[1].parentNode)logos[1].parentNode.removeChild(logos[1]);
    var nm=lb.querySelector('.login-nama');if(nm)nm.textContent='JagatExam';
    var sl=lb.querySelector('.login-slogan');if(sl)sl.textContent='Kontrol Developer';
    var uj=lb.querySelector('.login-ujian');if(uj&&uj.parentNode)uj.parentNode.removeChild(uj);
    var ta=lb.querySelector('.login-ta');if(ta&&ta.parentNode)ta.parentNode.removeChild(ta);
    }
    var name=(B.namaLembaga||'').trim();
    if(name){var nodes=document.querySelectorAll('#view *');
    for(var i=0;i<nodes.length;i++){var e=nodes[i];
    if(e.children.length===0&&(e.textContent||'').trim()===name){var card=e.closest('.card');
    if(card&&!card.dataset.jeDev){card.dataset.jeDev='1';card.innerHTML='<div class="adx-letter"><span class="adx-mark">JE</span><div class="adx-letter-t"><b>JagatExam</b><span>Kontrol Developer · panel pribadi</span></div></div>';}
    break}}}
    var rl=document.querySelector('.dx-role');if(rl&&rl.textContent!=='Kontrol Developer')rl.textContent='Kontrol Developer';
    }
    var raf=null;function schedule(){if(raf)return;raf=requestAnimationFrame(function(){raf=null;try{debrand()}catch(e){}})}
    if(typeof MutationObserver!=='undefined'){
    var v0=document.getElementById('view');if(v0)new MutationObserver(schedule).observe(v0,{childList:true,subtree:true,characterData:true});
    var t0=document.querySelector('.topbar');if(t0)new MutationObserver(schedule).observe(t0,{childList:true,subtree:true,characterData:true});
    }
    if(typeof Router!=='undefined'&&Router.run&&!Router.run.__adx){var or=Router.run.bind(Router);var wr=function(){var p=or();return Promise.resolve(p).then(schedule)};wr.__adx=1;Router.run=wr}
    schedule();
    })();
    