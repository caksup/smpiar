// JagatExam DASHX J14 — lapisan dashboard universal (hero + insight live + aksi).
      //==JEG-DASHX==
      (function(){
      'use strict';
      if(window.__jeDashX)return;window.__jeDashX=1;
try{document.body.setAttribute('data-panel',window.PANEL||'')}catch(e){}
      var clockIv=null;
      function pad(n){return (n<10?'0':'')+n}
      function greet(){var h=new Date().getHours();return h<11?'Selamat pagi':h<15?'Selamat siang':h<19?'Selamat sore':'Selamat malam'}
      function roleLabel(r){return r==='admin'?'Pengelola penuh':r==='operator'?'Operator lembaga':r==='guru'?'Guru':'Siswa'}
      function spark(vals){
      var w=220,h=54,max=Math.max.apply(null,vals.concat([1]));
      var pts=vals.map(function(v,i){var x=6+i*(w-12)/(vals.length-1);var y=h-8-(v/max)*(h-20);return [x,y]});
      var line=pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ');
      var area='6,'+(h-6)+' '+line+' '+(w-6)+','+(h-6);
      var dots=pts.map(function(p,i){return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.6" class="dx-dot'+(i===pts.length-1?' last':'')+'"/>'}).join('');
      return '<svg viewBox="0 0 '+w+' '+h+'" class="dx-spark" preserveAspectRatio="none" aria-hidden="true"><polygon points="'+area+'" class="dx-area"/><polyline points="'+line+'" class="dx-line"/>'+dots+'</svg>';
      }
      function dayBuckets(rows){
      var out=[0,0,0,0,0,0,0];var now=new Date();now.setHours(0,0,0,0);
      rows.forEach(function(r){var d=Math.floor((now.getTime()-(r.createdAt||0))/86400000);if(d>=0&&d<7)out[6-d]++});
      return out;
      }
      function fetchData(role,s){
      return Quota.cached('dx_'+role,45000,function(){
      var q;
      if(role==='siswa')q=db.collection('hasil').where('siswaId','==',s.id);
      else if(role==='guru')q=db.collection('hasil').where('guruId','==',s.id);
      else q=db.collection('hasil').orderBy('createdAt','desc');
      return q.limit(300).get().then(function(sn){return sn.docs.map(function(d){var x=d.data();return {skor:+x.skor||0,createdAt:x.createdAt||0}})});
      });
      }
      function actions(role){
      var A=[
      ['guru','paket','layers','Paket'],['guru','edit/new','plus','Buat Paket'],['guru','hasil','chart','Hasil'],['guru','analisis','search','Analisis'],['guru','rekap','layers','Rekap'],
      
      ['admin','paket','layers','Paket'],['admin','hasil','chart','Hasil'],['admin','analisis','search','Analisis'],['admin','backup','save','Backup'],
      ];
      return A.filter(function(a){return a[0]===role}).filter(function(a){var r=a[1].split('/')[0];return !window.Access||Access.allowed(role,r)});
      }
      function paintIns(box,role,s){
      return fetchData(role,s).then(function(rows){return appSettings().then(function(st){
      var kkm=+st.kkm||75;
      var n=rows.length;var avg=n?Math.round(rows.reduce(function(a,r){return a+r.skor},0)/n*10)/10:0;
      var pass=rows.filter(function(r){return r.skor>=kkm}).length;
      var acts=actions(role);
      box.innerHTML=
      '<div class="dx-tiles">'+
      '<div class="dx-tile t1"><b>'+n+'</b><span>Hasil tercatat</span></div>'+
      '<div class="dx-tile t2"><b>'+avg+'</b><span>Rata-rata nilai</span></div>'+
      '<div class="dx-tile t3"><b>'+pass+'</b><span>Di atas KKTP '+kkm+'</span></div>'+
      '<div class="dx-tile t4 dx-sparkbox"><span class="dx-sparklbl">Aktivitas 7 hari</span>'+spark(dayBuckets(rows))+'</div>'+
      '</div>'+
      (acts.length?'<div class="dx-acts">'+acts.map(function(a){return '<a class="dx-chip" href="#/'+a[1]+'">'+I(a[2],15)+' '+a[3]+'</a>'}).join('')+'</div>':'');
      })});
      }
      function enhance(){
      var s=Sess.get();if(!s)return;
      var v=document.getElementById('view');if(!v||!v.children.length)return;
      var h=(location.hash||'#/dashboard').slice(2).split('/')[0];
      if(h&&h!=='dashboard')return;
      ['dxHero','dxIns'].forEach(function(id){var o=document.getElementById(id);if(o&&o.parentNode)o.parentNode.removeChild(o)});
      v.classList.add('dx-on');
      var hero=document.createElement('div');hero.id='dxHero';hero.className='dx-hero';
      hero.innerHTML='<div class="dx-hero-l"><span class="dx-greet">'+greet()+'</span><b class="dx-name">'+esc(s.nama||s.id)+'</b><span class="dx-role">'+esc(roleLabel(s.role))+'</span></div>'+
      '<div class="dx-hero-r"><span class="dx-date" id="dxDate"></span><span class="dx-clock" id="dxClock">--:--:--</span><button class="dx-refresh" id="dxRefresh" title="Segarkan data" aria-label="Segarkan data">'+I('refresh',16)+'</button></div>';
      v.insertBefore(hero,v.firstChild);
      var ins=document.createElement('div');ins.id='dxIns';ins.className='dx-ins';
      v.insertBefore(ins,hero.nextSibling);
      paintIns(ins,s.role,s).catch(function(e){ins.innerHTML='<div class="dx-err">'+I('alert',14)+' Gagal memuat ringkasan: '+esc(e.message||e)+'</div>'});
      var rf=document.getElementById('dxRefresh');
      if(rf)rf.onclick=function(){Quota.del('dx_'+s.role);Router.run()};
      if(clockIv)clearInterval(clockIv);
      var tick=function(){var c=document.getElementById('dxClock');if(!c){clearInterval(clockIv);clockIv=null;return}var d=new Date();var dt=document.getElementById('dxDate');if(dt){var DN=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];var MN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];dt.textContent=DN[d.getDay()]+', '+d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()}c.textContent=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
      tick();clockIv=setInterval(tick,1000);
      }
      if(typeof Router!=='undefined'&&Router.run&&!Router.run.__dx){
      var or=Router.run.bind(Router);
      var wr=function(){var hh=(location.hash||'#/dashboard').slice(2).split('/')[0];var p=or();return Promise.resolve(p).then(function(){if(!hh||hh==='dashboard'){try{enhance()}catch(e){}}})};
      wr.__dx=1;Router.run=wr;
      }
      if(typeof MutationObserver!=='undefined'){
      var v0=document.getElementById('view');
      if(v0){var mo=new MutationObserver(function(){
      var hh=(location.hash||'#/dashboard').slice(2).split('/')[0];
      if(hh&&hh!=='dashboard')return;
      if(document.getElementById('dxHero'))return;
      var v=document.getElementById('view');
      if(v&&v.children.length){try{enhance()}catch(e){}}
      });mo.observe(v0,{childList:true,subtree:false})}
      }
      try{enhance()}catch(e){}
      })();
      