/* PUXFIX: tombol layar penuh header Admin & Guru.
   core.js memakai "const UI" (bukan window.UI) -> harus typeof UI. */
(function(){
if(window.__puxFs2)return;window.__puxFs2=1;
var IN='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
var OUT='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3M16 3v3a2 2 0 0 0 2 2h3M8 21v-3a2 2 0 0 0-2-2H3M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';
function sync(){var b=document.getElementById('btnFull');if(!b)return;var on=!!document.fullscreenElement;b.innerHTML=on?OUT:IN;b.title=on?'Keluar layar penuh':'Layar penuh';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',on?'true':'false')}
function toggle(){try{if(document.fullscreenElement){var p=document.exitFullscreen();if(p&&p.catch)p.catch(function(){})}else{var q=document.documentElement.requestFullscreen();if(q&&q.catch)q.catch(function(){if(typeof toast==='function')toast('Layar penuh ditolak browser','warn')})}}catch(e){if(typeof toast==='function')toast('Layar penuh tidak tersedia','warn')}}
function mount(){
var p=window.PANEL||'';if(p!=='a'&&p!=='g')return;
var act=document.querySelector('.tact');if(!act)return;
if(document.getElementById('btnFull'))return;
var b=document.createElement('button');b.type='button';b.className='ibtn';b.id='btnFull';
var th=document.getElementById('btnTheme');
if(th&&th.parentNode===act)act.insertBefore(b,th);else act.appendChild(b);
b.onclick=toggle;sync();
}
function hook(){
try{
if(typeof UI!=='undefined'&&UI&&typeof UI.shell==='function'&&!UI.shell.__pux){
var _s=UI.shell.bind(UI);
var w=function(nav,title){_s(nav,title);mount()};
w.__pux=1;UI.shell=w;
}
}catch(e){}
mount();
}
document.addEventListener('fullscreenchange',sync);
hook();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);
setTimeout(hook,0);setTimeout(hook,250);setTimeout(hook,900);setTimeout(hook,2000);
window.__puxMount=mount;
})();
