/* Preferensi siswa + SFX. Tema satu sumber lewat Theme (U1). */
const Prefs=(function(){
let ac=null;
function get(){try{return JSON.parse(localStorage.getItem('je_prefs')||'{}')}catch(e){return{}}}
function set(p){localStorage.setItem('je_prefs',JSON.stringify(Object.assign({},get(),p)));Theme.apply()}
function font(){return +get().font||16}
function sfxEnabled(paket){return !!(paket&&paket.sfx)&&get().sfx!==false}
function beep(kind,paket){
  if(!sfxEnabled(paket))return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const seq=kind==='finish'?[523,659,784]:kind==='ragu'?[392]:kind==='warn'?[220,220]:[660];const t0=ac.currentTime;
    seq.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t0+i*0.09);g.gain.exponentialRampToValueAtTime(0.08,t0+i*0.09+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+i*0.09+0.08);
      o.connect(g);g.connect(ac.destination);o.start(t0+i*0.09);o.stop(t0+i*0.09+0.09);});
  }catch(e){}
}
Theme.apply();
return {get,set,apply:Theme.apply,font,sfxEnabled,beep};
})();
