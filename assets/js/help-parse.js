/* J60 — Panduan Parse Soal (shared a/o/g, read-only) */
      function helpParseView(){
        var _I=(typeof I==='function')?I:function(){return ''};
          var body='';
            if(typeof ParseMode!=='undefined'&&ParseMode&&typeof ParseMode.helpHtml==='function'){
                body=ParseMode.helpHtml();
                  } else {
                      body='<div class="card err">'+_I('alert',16)+' Modul parser belum termuat. Muat ulang halaman.</div>';
                        }
                          var extra='<section class="hs">'+
                              '<h4>18 · Menjodohkan (jodoh)</h4>'+
                                  '<pre class="hc">1. [tipesoal:jodoh] Jodohkan jenis tembakan bola basket dengan nilai poinnya!\n'+
                                      '[labeljodoh:Kolom A (Tembakan);Kolom B (Nilai Poin)]\n'+
                                          '1. Tembakan hukuman (Free Throw)\n'+
                                              '2. Lay-up di dalam area garis tiga angka\n'+
                                                  '3. Tembakan dari luar garis melengkung besar\n'+
                                                      'A. 3 Poin\n'+
                                                          'B. 1 Poin\n'+
                                                              'C. 2 Poin\n'+
                                                                  'D. 0 Poin (pengecoh)\n'+
                                                                      'KUNCI: 1-B, 2-C, 3-A\n'+
                                                                          'SKOR: 3\n'+
                                                                              'BAHAS: Free throw 1 poin, lay-up 2 poin, tembakan tiga angka 3 poin.</pre>'+
                                                                                  '<ul>'+
                                                                                      '<li>Baris bernomor (<code>1.</code> <code>2.</code>) = <b>premis</b> (kiri). Baris berhuruf (<code>A.</code> <code>B.</code>) = <b>respons</b> (kanan).</li>'+
                                                                                          '<li>Respons harus ≥ premis (boleh lebih banyak sebagai pengecoh). Bila sama jumlah → warning.</li>'+
                                                                                              '<li>Satu respons hanya untuk satu premis (kunci ganda = error).</li>'+
                                                                                                  '<li><code>[labeljodoh:Kolom A;Kolom B]</code> opsional untuk mengganti judul kolom.</li>'+
                                                                                                      '<li>Format <code>KUNCI</code>: <code>1-B, 2-C, 3-A</code> (eksplisit, disarankan) atau huruf urut <code>B, C, A</code>.</li>'+
                                                                                                          '<li>"Dijawab" = semua premis terpasang (gerbang selesai terkunci sampai lengkap).</li>'+
                                                                                                              '<li>Skor: toggle <b>Menjodohkan skor parsial</b> di pengaturan paket. OFF = all-or-nothing; ON = proporsional.</li>'+
                                                                                                                  '<li>Gambar di premis/respons: <code>[urlg:URL|100]</code> di dalam teks item.</li>'+
                                                                                                                      '</ul>'+
                                                                                                                          '</section>';
                                                                                                                            body+=extra;
                                                                                                                              var back=window.PANEL==='root'?'#/dashboard':'#/dashboard';
                                                                                                                                var el=document.getElementById('view');
                                                                                                                                  if(!el)return;
                                                                                                                                    el.innerHTML='<div class="row spread" style="margin-bottom:10px">'+
                                                                                                                                        '<h1 class="ptitle">'+_I('book',22)+' Panduan Parse Soal</h1>'+
                                                                                                                                            '<a class="btn ghost" href="'+back+'">'+_I('left')+' Kembali</a>'+
                                                                                                                                                '</div>'+
                                                                                                                                                    '<div class="card help help-full">'+body+'</div>';
                                                                                                                                                      window.scrollTo(0,0);
                                                                                                                                                      }
                                                                                                                                                      window.helpParseView=helpParseView;
                                                                                                                                                      