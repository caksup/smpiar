// JagatExam BRAND: splash sekali per sesi + identitas lembaga di header/login.
// Additif: membungkus appSettings, UI.shell, loginView, logout. core.js tidak diubah.
(function(){
'use strict';
if(window.__jeBrand)return;window.__jeBrand=1;
var KEY='je_brand',DONE='je_sp_done';
function pick(st){st=st||{};return{namaLembaga:st.namaLembaga||'',tagline:st.tagline||'',alamat:st.alamat||'',tahunAjaran:st.tahunAjaran||'',logoJagat:st.logoJagat||'',logoInstansi:st.logoInstansi||'',headerLogo:st.headerLogo||'',namaUjian:st.namaUjian||'',loginNote:st.loginNote||'',loginNoteEnabled:!!st.loginNoteEnabled,splashStage1Ms:+st.splashStage1Ms||5000,splashStage2Ms:+st.splashStage2Ms||5000}}
function save(b){try{localStorage.setItem(KEY,JSON.stringify(b))}catch(e){}}
var B={};try{B=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){B={}}
function initials(){var n=String(B.namaLembaga||'JagatExam').trim(),w=n.split(/\s+/);return ((w[0]||'J').charAt(0)+((w[1]||'').charAt(0)||'')).toUpperCase()}
function logoEl(url,fb,cls){var d=document.createElement('div');d.className=cls;if(url){var i=document.createElement('img');i.src=url;i.alt='';i.onerror=function(){d.innerHTML='';d.textContent=fb};d.appendChild(i)}else d.textContent=fb;return d}
                      function smartLogo(val,fb,cls){var d=document.createElement('div');d.className=cls||'';if(!val){d.textContent=fb||'';return d}var v=String(val).trim();if(v.indexOf('<svg')===0){v=v.replace(/<script[^>]*>[\s\S]*?<\/script>/gi,'');d.innerHTML=v;return d}var i=document.createElement('img');i.src=v;i.alt='';i.onerror=function(){d.innerHTML='';d.textContent=fb||''};d.appendChild(i);return d}
function dismiss(){var s=document.getElementById('jeSplash');if(!s)return;try{sessionStorage.setItem(DONE,'1')}catch(e){}s.classList.add('out');setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s)},340)}
function watch(){if(window.__jeSplashInline)return;var n=0,iv=setInterval(function(){n++;var v=document.getElementById('view');if((v&&v.children.length>0)||n>25){clearInterval(iv);dismiss()}},100)}
if(document.getElementById('jeSplash')){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch()}
function topbar(){var b=document.querySelector('.topbar .brand');if(!b)return;var t=b.querySelector('b');if(t&&B.namaLembaga)t.textContent=B.namaLembaga;var sv=b.querySelector('svg');if(!sv)return;var logo=B.headerLogo||B.logoInstansiUrl||B.logoInstansi||'';if(!logo)return;var v=String(logo).trim();if(v.indexOf('<svg')===0){var scriptRe=new RegExp('<script[^>]*>[\\s\\S]*?</script>','gi');v=v.replace(scriptRe,'');var d=document.createElement('div');d.innerHTML=v;var svg=d.firstChild;if(svg){svg.className.baseVal='jb-logo';svg.style.maxHeight='22px';svg.style.maxWidth='22px';sv.parentNode.replaceChild(svg,sv)}}else{var img=document.createElement('img');img.src=v;img.alt='';img.className='jb-logo';img.onerror=function(){if(img.parentNode)img.parentNode.removeChild(img)};sv.parentNode.replaceChild(img,sv)}}
function login(){var a=document.querySelector('.authcard');if(!a)return;var lg=a.querySelector('.authlogo');
if(lg&&!lg.__brand){lg.__brand=1;lg.innerHTML='';var w=document.createElement('div');w.className='jb-logos';w.appendChild(logoEl(B.logoInstansiUrl,initials(),'jb-logo'));w.appendChild(logoEl(B.logoOwnerUrl,'★','jb-logo'));lg.appendChild(w);
var nm=document.createElement('div');nm.className='jb-nama';nm.textContent=B.namaLembaga||'JagatExam';lg.appendChild(nm);
if(B.tagline){var tg=document.createElement('div');tg.className='jb-tag';tg.textContent=B.tagline;lg.appendChild(tg)}}
if(!a.querySelector('.jb-foot')&&(B.alamat||B.tahunAjaran)){var ft=document.createElement('div');ft.className='jb-foot mut';ft.textContent=[B.alamat,B.tahunAjaran?'T.A. '+B.tahunAjaran:''].filter(Boolean).join(' • ');a.appendChild(ft)}}
function apply(){try{topbar()}catch(e){}try{login()}catch(e){}}
if(typeof window.appSettings==='function'&&!window.appSettings.__brand){var oa=window.appSettings;var wa=function(){return Promise.resolve(oa.apply(null,arguments)).then(function(st){B=pick(st);save(B);apply();return st})};wa.__brand=1;window.appSettings=wa}
if(typeof UI!=='undefined'&&UI&&typeof UI.shell==='function'&&!UI.shell.__brand){var os=UI.shell.bind(UI);var ws=function(nav,title){os(nav,title);setTimeout(apply,0)};ws.__brand=1;UI.shell=ws}
if(typeof window.loginView==='function'&&!window.loginView.__brand){var ol=window.loginView;var wlv=function(role,label){return Promise.resolve(ol(role,label)).then(function(){
                                  var card=document.querySelector('.authcard');if(!card)return;
                                  var logo=card.querySelector('.authlogo');if(logo)logo.remove();
                                  var h2=card.querySelector('h2');if(h2)h2.remove();
                                  var p=card.querySelector('p.mut');if(p)p.remove();
                                  var brand=document.createElement('div');brand.className='login-brand';
                                  var scriptRe=new RegExp('<script[^>]*>[\\s\\S]*?</script>','gi');
                                  function sm(val,fb){var d=document.createElement('div');d.className='login-logo';if(!val){d.textContent=fb||'';return d}var v=String(val).trim();if(v.indexOf('<svg')===0){v=v.replace(scriptRe,'');d.innerHTML=v;return d}var i=document.createElement('img');i.src=v;i.alt='';i.onerror=function(){d.innerHTML='';d.textContent=fb||''};d.appendChild(i);return d}
                                  brand.appendChild(sm(B.logoJagat||B.logoOwnerUrl,'JX'));
                                  brand.appendChild(sm(B.logoInstansi||B.logoInstansiUrl,''));
                                  var nm=document.createElement('div');nm.className='login-nama';nm.textContent=B.namaLembaga||'JagatExam';brand.appendChild(nm);
                                  if(B.tagline){var sl=document.createElement('div');sl.className='login-slogan';sl.textContent=B.tagline;brand.appendChild(sl)}
                                  if(B.namaUjian){var uj=document.createElement('div');uj.className='login-ujian';uj.textContent=B.namaUjian;brand.appendChild(uj)}
                                  if(B.tahunAjaran){var ta=document.createElement('div');ta.className='login-ta';ta.textContent='T.A. '+B.tahunAjaran;brand.appendChild(ta)}
                                  var sep=document.createElement('hr');sep.className='login-sep';brand.appendChild(sep);
                                  var status=document.createElement('div');status.className='login-status'+(navigator.onLine?' online':'');status.innerHTML='<span class="dot"></span><span>'+(navigator.onLine?'Online':'Offline')+'</span>';brand.appendChild(status);
                                  card.insertBefore(brand,card.firstChild);
                                  var updateStatus=function(){status.className='login-status'+(navigator.onLine?' online':'');status.querySelector('span:last-child').textContent=navigator.onLine?'Online':'Offline'};
                                  window.addEventListener('online',updateStatus);window.addEventListener('offline',updateStatus);
                                  if(B.loginNoteEnabled&&B.loginNote){var note=document.createElement('div');note.className='login-note';note.innerHTML='<span class="note-icon">'+I('info',14)+'</span>'+esc(B.loginNote);var form=card.querySelector('form');if(form)form.parentNode.insertBefore(note,form.nextSibling)}
                                  login()
                                  })};wlv.__brand=1;window.loginView=wlv}
if(typeof window.logout==='function'&&!window.logout.__brand){var og=window.logout;var wlo=function(){try{sessionStorage.removeItem(DONE)}catch(e){}return og.apply(null,arguments)};wlo.__brand=1;window.logout=wlo}
window.Brand={get:function(){return B},apply:apply,refresh:function(){return window.appSettings().then(function(){return B})}};
apply();
})();
