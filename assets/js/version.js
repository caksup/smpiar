const APP_V=137;
const TAHAP=7;
const APP_U='J67b';
const JENIS={
  tka:{label:'Simulasi TKA',icon:'award',warna:'b-pri',timer:true,jendela:false,tenggat:false,ulangan:false},
  uh:{label:'Sumatif Harian',icon:'clock',warna:'b-warn',timer:true,jendela:true,tenggat:false,ulangan:false},
  sts:{label:'Sumatif Tengah Semester',icon:'layers',warna:'b-err',timer:true,jendela:true,tenggat:false,ulangan:false},
  us:{label:'Sumatif Akhir Semester',icon:'layers',warna:'b-err',timer:true,jendela:true,tenggat:false,ulangan:false},
  pr:{label:'Tugas Rumah',icon:'book',warna:'b-ok',timer:false,jendela:false,tenggat:true,ulangan:true},
  latihan:{label:'Latihan Bebas',icon:'play',warna:'',timer:false,jendela:false,tenggat:false,ulangan:true}
};
const JENIS_ORDER=['tka','uh','sts','us','pr','latihan'];
function jenisInfo(k){return JENIS[k]||JENIS.latihan}
function statusPaket(p){const now=Date.now(),info=jenisInfo(p.jenis||'tka');if(p.status!=='rilis')return{label:'Draft',cls:'b-warn',aktif:false};if(info.jendela){const buka=p.bukaAt||0,tutup=p.tutupAt||0;if(buka&&now<buka)return{label:'Belum dibuka',cls:'b-warn',aktif:false,sisa:buka-now};if(tutup&&now>tutup)return{label:'Selesai',cls:'b-err',aktif:false};if(buka&&tutup)return{label:'Berlangsung',cls:'b-ok',aktif:true,sisa:tutup-now};return{label:'Rilis',cls:'b-ok',aktif:true}}if(info.tenggat&&p.tenggatAt){if(now>p.tenggatAt)return{label:'Tenggat lewat',cls:'b-err',aktif:false};return{label:'Rilis',cls:'b-ok',aktif:true,sisa:p.tenggatAt-now}}return{label:'Rilis',cls:'b-ok',aktif:true}}
function sisaStr(ms){if(!ms||ms<0)return'';const j=Math.floor(ms/3600e3),m=Math.floor((ms%3600e3)/60000),d=Math.floor(j/24);if(d>0)return d+' hari '+(j%24)+' jam';if(j>0)return j+' jam '+(m||0)+' mnt';return m+' mnt'}
//==FIXE== ekspos const ke window (core.js & admin.js membacanya via window.*)
if(typeof APP_V!=='undefined')window.APP_V=APP_V;
if(typeof APP_U!=='undefined')window.APP_U=APP_U;
if(typeof TAHAP!=='undefined')window.TAHAP=TAHAP;
if(typeof JENIS!=='undefined')window.JENIS=JENIS;
if(typeof JENIS_ORDER!=='undefined')window.JENIS_ORDER=JENIS_ORDER;
