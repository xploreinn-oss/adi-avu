// Everything is synthesised live (Web Audio): no recordings. Carol tunes used are public domain.
let ac,music,sfx,timer,theme='village',step=0,next=0,vol={m:.6,s:.8,on:true};
const hz=n=>440*2**((n-69)/12);
const SONGS={ // [midi,beats]
 village:[[67,.75],[69,.25],[67,.5],[64,1.5],[67,.75],[69,.25],[67,.5],[64,1.5],[74,1],[74,.5],[71,1.5],[72,1],[72,.5],[67,1.5],[69,1],[69,.5],[72,.75],[71,.25],[69,.5],[67,.75],[69,.25],[67,.5],[64,1.5]], // Silent Night
 museum:[[76,1],[72,1],[67,1],[72,1],[74,1],[71,1],[67,2],[69,1],[72,1],[76,1],[74,1],[72,2],[67,2]],
 finale:[[62,1],[67,1],[67,.5],[69,.5],[67,.5],[66,.5],[64,1],[64,1],[64,1],[69,1],[69,.5],[71,.5],[69,.5],[67,.5],[66,1],[62,1],[62,1],[71,1],[71,.5],[72,.5],[71,.5],[69,.5],[67,1],[64,1],[62,.5],[62,.5],[64,1],[69,1],[66,1],[67,2]] // We Wish You A Merry Christmas
};
function tone(f,t,dur,v,type='sine',out=music,att=.01){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05);}
function noise(t,dur,freq,v,out=sfx,type='lowpass'){const n=ac.sampleRate*dur|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;g.gain.value=v;s.connect(f).connect(g).connect(out);s.start(t);}
function schedule(){
  if(!ac)return;const beat=theme==='finale'?.42:theme==='museum'?.72:.6;
  while(next<ac.currentTime+.4){const song=SONGS[theme],[n,d]=song[step%song.length],t=Math.max(next,ac.currentTime);
    tone(hz(n),t,d*beat*2.2,.16,'triangle');tone(hz(n)*2,t,d*beat,.035);
    if(step%3===0){[48,55,64].forEach(c=>tone(hz(c+[0,5,7,0][(step/3|0)%4]),t,beat*4,theme==='finale'?.07:.035,theme==='finale'?'sawtooth':'sine',music,.5));}
    if(theme!=='museum'&&step%2===0){tone(hz(n+24),t,.35,.025);tone(hz(n+31),t+.07,.3,.015);}
    next=t+d*beat;step++;}
}
export function start(){
  if(ac){ac.resume();return;}
  ac=new(window.AudioContext||window.webkitAudioContext)();music=ac.createGain();sfx=ac.createGain();music.connect(ac.destination);sfx.connect(ac.destination);apply();
  // wind
  const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++)d[i]=l=(l+.02*(Math.random()*2-1))/1.02;
  const s=ac.createBufferSource(),g=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=.35;lfo.frequency.value=.09;lg.gain.value=.2;lfo.connect(lg).connect(g.gain);s.connect(g).connect(sfx);s.start();lfo.start();
  next=ac.currentTime+.2;timer=setInterval(schedule,120);
}
function apply(){if(music){music.gain.value=vol.on?vol.m:0;sfx.gain.value=vol.s;}}
export const set=(k,v)=>{vol[k]=v;apply();};
export const settings=()=>vol;
export const setTheme=t=>{if(t!==theme){theme=t;step=0;}};
export function play(k){
  if(!ac)return;const t=ac.currentTime;
  if(k==='step')noise(t,.09,900+Math.random()*500,.22);
  if(k==='kiss'){noise(t,.09,1800,.5,sfx,'bandpass');const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(500,t+.04);o.frequency.exponentialRampToValueAtTime(1900,t+.17);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.35,t+.14);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g).connect(sfx);o.start(t);o.stop(t+.3);noise(t+.18,.06,2600,.8,sfx,'bandpass');}
  if(k==='hug'){[55,59,62,67,71].forEach((n,i)=>tone(hz(n),t+i*.12,2.4,.12,'sine',sfx,.3));[0,.28].forEach(d=>tone(70,t+.6+d,.18,.5,'sine',sfx));}
  if(k==='bite'){noise(t,.07,1400,.7,sfx,'bandpass');noise(t+.16,.06,1100,.5,sfx,'bandpass');tone(420,t+.45,.25,.1,'sine',sfx,.08);tone(520,t+.62,.35,.1,'sine',sfx,.08);}
  if(k==='sip')[0,.14,.28,.42].forEach((d,i)=>{noise(t+d,.1,900+i*180,.35,sfx,'bandpass');tone(300+i*60,t+d,.08,.08,'sine',sfx);});
  if(k==='click')tone(880,t,.12,.15,'sine',sfx);
  if(k==='door'){noise(t,.6,300,.7);tone(110,t,.5,.2,'sawtooth',sfx,.1);}
  if(k==='paper'){noise(t,.35,3000,.3,sfx,'highpass');}
  if(k==='gift'){noise(t,.25,2500,.4,sfx,'highpass');[60,64,67,72,76].forEach((n,i)=>tone(hz(n+12),t+.15+i*.09,.6,.18,'triangle',sfx));}
  if(k==='magic')for(let i=0;i<14;i++)tone(hz(72+[0,4,7,11,14][i%5]+12*(i/5|0)),t+i*.06,.7,.09,'sine',sfx);
  if(k==='santa')[0,.35,.7].forEach(o=>{tone(130,t+o,.3,.3,'sawtooth',sfx,.05);tone(98,t+o+.12,.2,.2,'triangle',sfx);});
  if(k==='boom'){noise(t,.9,500,.9);for(let i=0;i<8;i++)noise(t+.2+Math.random()*.5,.05,5000,.3,sfx,'highpass');}
}
