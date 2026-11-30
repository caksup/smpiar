/* BBCode aman + lint. U1: kolom tabel dihitung setelah normalisasi sel. */
const BB=(function(){
const PAIR={b:1,i:1,u:1,s:1,sup:1,sub:1,tc:1,lt:1,rt:1,ct:1,jt:1,t:1,rtl:1};
const RAW={tabel:1,list:1};
const VOID={hr:1,urlg:1,audio:1};
const COLORS={merah:1,jingga:1,kuning:1,hijau:1,toska:1,biru:1,laut:1,ungu:1,magenta:1,pink:1,cokelat:1,abu:1,hitam:1,putih:1};
const KNOWN=Object.assign({},PAIR,RAW,VOID);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function validUrl(u){return /^https?:\/\/[^\s]+$/i.test(u||'')}
function lum(h){const m=h.replace('#','');const r=parseInt(m.substr(0,2),16)/255,g=parseInt(m.substr(2,2),16)/255,b=parseInt(m.substr(4,2),16)/255;const f=x=>x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function cells(row){let c=String(row).split('|').map(x=>x.trim());if(c.length&&c[0]==='')c.shift();if(c.length&&c[c.length-1]==='')c.pop();return c}
function tokenize(src){
  const toks=[];let line=1,i=0,buf='';
  const flush=()=>{if(buf){toks.push({t:'text',v:buf,line});buf=''}};
  while(i<src.length){
    const ch=src[i];
    if(ch==='\\'&&src[i+1]==='['){buf+='[';i+=2;continue}
    if(ch==='['){const close=src.indexOf(']',i);
      if(close>i){const inner=src.slice(i+1,close);const m=inner.match(/^(\/?)([a-zA-Z]+)(?::([\s\S]*))?$/);
        if(m){flush();line+=(inner.match(/\n/g)||[]).length;toks.push({t:'tag',close:!!m[1],name:m[2].toLowerCase(),arg:(m[3]||'').trim(),line});i=close+1;continue}}}
    if(ch==='\n')line++;
    buf+=ch;i++;
  }
  flush();return toks;
}
function captureRaw(toks,k,name){
  let raw='',depth=1,j=k+1,closed=false;
  for(;j<toks.length;j++){const t=toks[j];
    if(t.t==='tag'&&t.name===name&&!t.close){depth++;raw+='['+name+(t.arg?':'+t.arg:'')+']';continue}
    if(t.t==='tag'&&t.name===name&&t.close){depth--;if(depth===0){closed=true;break}raw+='[/'+name+']';continue}
    raw+=t.t==='text'?t.v:'['+(t.close?'/':'')+t.name+(t.arg?':'+t.arg:'')+']';
  }
  return {raw,j,closed};
}
function parse(src){
  const toks=tokenize(String(src||''));const errors=[],warnings=[];
  const root={tag:'root',children:[]};const stack=[root];const top=()=>stack[stack.length-1];
  for(let k=0;k<toks.length;k++){
    const tk=toks[k];
    if(tk.t==='text'){top().children.push({type:'text',v:tk.v,line:tk.line});continue}
    const name=tk.name;
    if(!KNOWN[name]){errors.push({line:tk.line,msg:'Tag tidak dikenal: ['+name+']'});top().children.push({type:'text',v:'['+(tk.close?'/':'')+name+(tk.arg?':'+tk.arg:'')+']',line:tk.line});continue}
    if(tk.close){
      let idx=-1;for(let j=stack.length-1;j>0;j--){if(stack[j].tag===name){idx=j;break}}
      if(idx<0){errors.push({line:tk.line,msg:'[/'+name+'] tanpa pembuka'});continue}
      if(idx!==stack.length-1)warnings.push({line:tk.line,msg:'Penutupan tidak rapi di [/'+name+']'});
      while(stack.length-1>idx)stack.pop();
      stack.pop();continue;
    }
    if(VOID[name]){
      if(name==='urlg'){const p=tk.arg.split('|');const url=p[0].trim(),w=(p[1]||'').trim();
        if(!validUrl(url))errors.push({line:tk.line,msg:'URL gambar tidak valid: '+(url||'(kosong)')});
        top().children.push({type:'urlg',url,w,line:tk.line});
      }else if(name==='audio'){const url=tk.arg.trim();if(!validUrl(url))errors.push({line:tk.line,msg:'URL audio tidak valid: '+(url||'(kosong)')});top().children.push({type:'audio',url,line:tk.line});}
      else top().children.push({type:'hr',line:tk.line});
      continue;
    }
    if(RAW[name]){
      const c=captureRaw(toks,k,name);
      if(!c.closed)errors.push({line:tk.line,msg:'['+name+'] belum ditutup'});
      if(name==='tabel'){
        const rows=c.raw.split('\n').map(r=>r.trim()).filter(r=>r.includes('|'));
        const cols=rows.map(r=>cells(r).length);
        if(cols.length&&new Set(cols).size>1)warnings.push({line:tk.line,msg:'Jumlah kolom tabel tidak konsisten — dirapikan otomatis'});
      }
      top().children.push({type:name,arg:tk.arg,raw:c.raw,line:tk.line});
      k=c.j;continue;
    }
    if(name==='tc'){
      const c=tk.arg.toLowerCase();let style='';
      if(COLORS[c])style='color:var(--c-'+c+')';
      else if(/^#[0-9a-f]{6}$/i.test(c)){style='color:'+c;const L=lum(c);if(L>0.85)warnings.push({line:tk.line,msg:'Warna '+c+' terlalu terang untuk tema terang'});if(L<0.06)warnings.push({line:tk.line,msg:'Warna '+c+' terlalu gelap untuk tema gelap'});}
      else if(/^#[0-9a-f]{3}$/i.test(c))style='color:'+c;
      else errors.push({line:tk.line,msg:'Warna tidak dikenal: '+(tk.arg||'(kosong)')+' — pakai nama palet atau #hex'});
      const node={type:'el',tag:'tc',style,children:[],line:tk.line};top().children.push(node);stack.push(node);continue;
    }
    const node={type:'el',tag:name,children:[],line:tk.line};top().children.push(node);stack.push(node);
  }
  for(let j=1;j<stack.length;j++)errors.push({line:stack[j].line,msg:'['+stack[j].tag+'] belum ditutup'});
  return {root,errors,warnings};
}
function renderNodes(nodes){
  let out='';
  for(const n of nodes){
    if(n.type==='text'){out+=esc(n.v).replace(/\n/g,'<br>');continue}
    if(n.type==='hr'){out+='<hr class="bb-hr">';continue}
    if(n.type==='urlg'){if(!validUrl(n.url)){out+='<span class="bb-bad">[gambar: URL salah]</span>';continue}
      let st='';if(/^\d+$/.test(n.w))st='max-width:'+Math.min(1200,+n.w)+'px';else if(/^\d{1,3}%$/.test(n.w))st='max-width:'+n.w;
      out+='<img class="bb-img" src="'+esc(n.url)+'" alt="" loading="lazy"'+(st?' style="'+st+'"':'')+' data-zoom="1">';continue}
    if(n.type==='audio'){if(!validUrl(n.url)){out+='<span class="bb-bad">[audio: URL salah]</span>';continue}
      out+='<span class="bb-audiowrap"><audio class="bb-audio" controls preload="none" src="'+esc(n.url)+'"></audio></span>';continue}
    if(n.type==='tabel'){out+=renderTable(n);continue}
    if(n.type==='list'){out+=renderList(n.raw);continue}
    if(n.type==='el'){
      const inner=renderNodes(n.children);
      if(n.tag==='b')out+='<b>'+inner+'</b>';
      else if(n.tag==='i')out+='<i>'+inner+'</i>';
      else if(n.tag==='u')out+='<u>'+inner+'</u>';
      else if(n.tag==='s')out+='<s>'+inner+'</s>';
      else if(n.tag==='sup')out+='<sup>'+inner+'</sup>';
      else if(n.tag==='sub')out+='<sub>'+inner+'</sub>';
      else if(n.tag==='tc')out+='<span style="'+n.style+'">'+inner+'</span>';
      else if(n.tag==='lt')out+='<div class="bb-lt">'+inner+'</div>';
      else if(n.tag==='rt')out+='<div class="bb-rt">'+inner+'</div>';
      else if(n.tag==='ct')out+='<div class="bb-ct">'+inner+'</div>';
      else if(n.tag==='jt')out+='<div class="bb-jt">'+inner+'</div>';
      else if(n.tag==='t')out+='<div class="bb-t">'+inner+'</div>';
else if(n.tag==='rtl')out+='<div class="bb-rtl" dir="rtl" lang="ar">'+inner+'</div>';
      else out+=inner;
    }
  }
  return out;
}
function renderTable(n){
  const rows=n.raw.split('\n').map(r=>r.trim()).filter(r=>r.includes('|'));
  if(!rows.length)return '<span class="bb-bad">[tabel kosong]</span>';
  const grid=rows.map(cells);const max=Math.max.apply(null,grid.map(r=>r.length));
  let h='<div class="bb-tblwrap"><table class="bb-tbl">'+(n.arg?'<caption>'+esc(n.arg)+'</caption>':'');
  grid.forEach((r,i)=>{while(r.length<max)r.push('');const tag=i===0?'th':'td';
    h+='<tr>'+r.map(c=>'<'+tag+'>'+render(c)+'</'+tag+'>').join('')+'</tr>';});
  return h+'</table></div>';
}
function renderList(raw){
  const items=raw.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.replace(/^[-*•]\s*/,''));
  return '<ul class="bb-list">'+items.map(it=>'<li>'+render(it)+'</li>').join('')+'</ul>';
}
function render(src){return renderNodes(parse(src).root.children)}
function check(src){const p=parse(src);return {errors:p.errors,warnings:p.warnings}}
function bindZoom(rootEl){(rootEl||document).querySelectorAll('img[data-zoom]').forEach(img=>{img.onclick=()=>{const ov=document.createElement('div');ov.className='lightbox';ov.innerHTML='<img src="'+img.src+'" alt="">';ov.onclick=()=>ov.remove();document.body.appendChild(ov)}})}
return {render,check,bindZoom,validUrl,COLORS};
})();
