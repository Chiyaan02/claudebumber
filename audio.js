// ---------- ஒலி: Web Audio (கோப்புகள் தேவையில்லை) ----------
let AC, master, musicGain, sfxGain, musicOn = true, sfxOn = true, musicTimer;
function initAudio(){
  AC = new (window.AudioContext||window.webkitAudioContext)();
  master = AC.createGain(); master.connect(AC.destination);
  musicGain = AC.createGain(); musicGain.gain.value = 0.12; musicGain.connect(master);
  sfxGain = AC.createGain(); sfxGain.gain.value = 0.6; sfxGain.connect(master);
}
function tone(f, t, d, type='square', vol=0.3, f2, out=sfxGain){
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type;
  o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+d);
  o.connect(g).connect(out); o.start(t); o.stop(t+d+0.05);
}
function noise(t, d, vol=0.5, filt='lowpass', f=800, f2){
  const b=AC.createBuffer(1, AC.sampleRate*d, AC.sampleRate), c=b.getChannelData(0);
  for(let i=0;i<c.length;i++) c[i]=Math.random()*2-1;
  const s=AC.createBufferSource(); s.buffer=b;
  const fl=AC.createBiquadFilter(); fl.type=filt; fl.frequency.setValueAtTime(f,t);
  if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  const g=AC.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+d);
  s.connect(fl).connect(g).connect(sfxGain); s.start(t);
}
const SFX = {
  engine:t=>{tone(60,t,1.2,'sawtooth',0.25,140);tone(90,t,1.2,'square',0.1,180)},
  zoom:t=>{tone(200,t,0.7,'sawtooth',0.3,900);noise(t,0.6,0.2,'bandpass',500,3000)},
  crash:t=>{noise(t,0.6,0.9,'lowpass',3000,200);tone(120,t,0.3,'square',0.4,40)},
  boom:t=>{tone(150,t,0.9,'sine',0.9,30);noise(t,0.9,0.7,'lowpass',1200,60)},
  screech:t=>noise(t,0.6,0.5,'bandpass',3500,2200),
  sparkle:t=>[0,.12,.24,.36,.48].forEach((x,i)=>tone(1200+i*300,t+x,0.25,'sine',0.25)),
  count:t=>{tone(440,t,0.25,'square',0.3);tone(440,t+.5,0.25,'square',0.3);tone(880,t+1,0.5,'square',0.35)},
  tick:t=>[0,.3,.6].forEach(x=>tone(1000,t+x,0.06,'square',0.2)),
  whee:t=>tone(300,t,1.2,'triangle',0.35,1500),
  cheer:t=>{noise(t,1.5,0.35,'bandpass',1500);[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.12,0.3,'triangle',0.25))},
  jingle:t=>[523,587,659,784,659,784,1047].forEach((f,i)=>tone(f,t+i*.15,0.25,'triangle',0.3))
};
function playSfx(list){
  if(!AC||!sfxOn) return; const now=AC.currentTime;
  list.forEach(s=>{const [n,ms]=s.trim().split('@'); SFX[n]&&SFX[n](now+(+ms||0)/1000);});
}
// பின்னணி இசை: சின்ன குதூகல லூப்
const MEL=[392,440,494,523,494,440,392,330, 349,392,440,392,349,330,294,330];
const BAS=[131,131,165,165,175,175,147,147];
function scheduleMusic(){
  const t=AC.currentTime+0.05, step=0.22;
  MEL.forEach((f,i)=>tone(f,t+i*step,0.18,'triangle',0.5,null,musicGain));
  BAS.forEach((f,i)=>tone(f,t+i*step*2,0.4,'sine',0.7,null,musicGain));
  musicTimer=setTimeout(scheduleMusic, MEL.length*step*1000);
}
function setMusic(on){ musicOn=on; bMusic.classList.toggle('off',!on);
  clearTimeout(musicTimer); if(on&&AC) scheduleMusic(); musicGain&&(musicGain.gain.value=on?0.12:0); }
bMusic.onclick=()=>setMusic(!musicOn);
bSfx.onclick=()=>{sfxOn=!sfxOn; bSfx.classList.toggle('off',!sfxOn); bSfx.textContent=sfxOn?'🔊':'🔇';};

