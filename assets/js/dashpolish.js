/* OFFPOL: rapikan dashboard admin/guru. Additive: hanya menambah
   class + membungkus kartu jadi lipatan + menandai roadmap benar.
   Tidak menghapus node/fitur apa pun. */
(function(){
if(window.__jeDp)return;window.__jeDp=1;
var CHECK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
function fold(card,h3){
if(card.querySelector('details.dp-fold'))return;
var d=document.createElement('details');d.className='dp-fold';
var sum=document.createElement('summary');sum.appendChild(h3.cloneNode(true));
var body=document.createElement('div');body.className='dp-foldbody';
d.appendChild(sum);d.appendChild(body);
var kids=[];for(var i=0;i<card.children.length;i++)kids.push(card.children[i]);
for(var j=0;j<kids.length;j++){if(kids[j]!==h3)body.appendChild(kids[j]);}
card.innerHTML='';card.appendChild(d);
}
function polish(){
var view=document.getElementById('view');if(!view)return;
view.classList.add('dp');
var g=view.querySelector('.dashgrid');if(g)g.classList.add('dp-grid');
var as=view.querySelectorAll('a.btn');
if(as.length&&as[0].parentNode&&as[0].parentNode.classList.contains('row'))as[0].parentNode.classList.add('dp-actions');
var cards=view.querySelectorAll('.card');
for(var i=0;i<cards.length;i++){var h=cards[i].querySelector('h3');if(!h)continue;var t=h.textContent||'';if(/Roadmap|U1 —|Per Jenis Asesmen/.test(t))fold(cards[i],h);}
var tis=view.querySelectorAll('.tl .ti');
for(var k=0;k<tis.length;k++){tis[k].classList.add('done');var sv=tis[k].querySelector('svg');if(sv)sv.outerHTML=CHECK;}
var tl=view.querySelector('.tl');
if(tl&&!tl.querySelector('.dp-u')){
var us=[['U1','Stabil & hemat kuota'],['U2','Jenis asesmen & paket rapi'],['U3','Ruang siswa bersih'],['U4','Bank soal & input cepat'],['U5','Rekap & raport']];
var html='';for(var u=0;u<us.length;u++)html+='<div class="ti done dp-u">'+CHECK+'<div><b>'+us[u][0]+' — '+us[u][1]+' ✓</b></div></div>';
tl.insertAdjacentHTML('beforeend',html);
}
var pr=view.querySelector('.prow');if(pr)pr.classList.add('dp-prow');
}
if(typeof dashFondasi==='function'&&!dashFondasi.__dp){
var o=dashFondasi;
var w=function(extra){return Promise.resolve(o(extra)).then(function(){polish()})};
w.__dp=1;window.dashFondasi=w;
}
})();
