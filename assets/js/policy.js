/* Kebijakan: whitelist domain media (error bila di luar daftar) + mode maintenance */
const Policy=(function(){
let domains=[],maintenance=false;
function host(u){try{return new URL(u).hostname.toLowerCase()}catch(e){return ''}}
function allowed(u){if(!domains.length)return true;const h=host(u);return domains.some(d=>h===d||h.endsWith('.'+d))}
function load(){return appSettings().then(st=>{domains=String(st.mediaDomains||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);const until=+st.maintenanceUntil||0;const on=!!st.maintenance&&!(until&&Date.now()>=until);maintenance=on;window.__maintenance=on;window.__maintCfg={on:!!st.maintenance,roles:Array.isArray(st.maintenanceRoles)?st.maintenanceRoles:['operator','guru','siswa'],until:until,note:String(st.maintenanceNote||'')};return st}).catch(()=>{})}
const _chk=BB.check;
BB.check=function(src){
  const r=_chk(src);const s=String(src||'');
  const re=/\[(urlg|audio):([^\]|]+)/g;let m;
  while((m=re.exec(s))){
    const url=m[2].trim();
    if(!allowed(url)){
      const line=s.slice(0,m.index).split('\n').length;
      r.errors.push({line,msg:'Domain media tidak diizinkan: '+(host(url)||url)+' — whitelist: '+domains.join(', ')});
    }
  }
  return r;
};
load();
return {allowed,load,host,get maintenance(){return maintenance},get domains(){return domains}};
})();
//==FIXE== admin.js: if(window.Policy) await Policy.load() setelah simpan Pengaturan
if(typeof Policy!=='undefined')window.Policy=Policy;
