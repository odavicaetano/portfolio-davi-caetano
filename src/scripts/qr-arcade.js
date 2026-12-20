// QR Studio: Pixel Invasion. Independent, temporary arcade layer.
import {playerSprite, enemySprites, flashSprites, trophyFrames, enemySpecs, heartIcon, pauseIcon, playIcon, speakerIcon, powerSpecs, dropSprites} from './qr-arcade-art.js?v=originais-20261219';
import {createQRBoss,layoutQRBoss,advanceQRBoss,hitQRBoss,qrBossPorts,qrBossColor,QR_BOSS_DARK,drawBossRim,drawBossJet} from './qr-arcade-boss.js?v=redesenho-20261219';
import {fieldSize,contact,wavePlan,entry,advanceEntry} from './qr-arcade-flight.js?v=voo-20261217';
let active=null;
export function prepareQRArcade(){
  if(document.getElementById('qr-arcade-font'))return;
  const link=document.createElement('link');link.id='qr-arcade-font';link.rel='stylesheet';link.href='https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600;700&display=swap';document.head.append(link);
  link.addEventListener('load',()=>document.fonts?.load('600 16px "Pixelify Sans"').catch(()=>{}),{once:true});
}
let themeTimer=0;
const root=()=>document.documentElement;
const closeIcon='<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 3h2v2h2v2h2V5h2V3h2v2h-2v2H9v2h2v2h2v2h-2v-2H9V9H7v2H5v2H3v-2h2V9h2V7H5V5H3z"/></svg>';
function activateTheme(){
  clearTimeout(themeTimer);
  root().classList.remove('qr-arcade-return');
  // O jornal já colore a camada inteira do jogo, inclusive os menus.
  root().classList.toggle('qr-arcade-theme', !root().classList.contains('titanic-theme'));
}
function returnTheme(){
  clearTimeout(themeTimer);
  if (!root().classList.contains('qr-arcade-theme')) return;
  const el=root(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  themeTimer=setTimeout(()=>{if(!el.classList.contains('qr-arcade-theme'))return;el.classList.add('qr-arcade-return');void el.offsetWidth;el.classList.remove('qr-arcade-theme');themeTimer=setTimeout(()=>el.classList.remove('qr-arcade-return'),quiet?0:10080);},10000);
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const MAX_LIVES=3,FULL_HEART_POINTS=50;
const STAGE_TARGET=100, FLEET_PERCENT=75;
const SHIELD_RADIUS=24,RESERVE_RADIUS=28,SHIELD_HIT_INTERVAL=.16;
const blues=['#1643cb','#1378ff','#27beff','#86eaff','#dbfaff'];
// Distância mínima entre as duas naves durante o quadro, inclusive em arrastos rápidos.
function crossesShield(x0,y0,x1,y1,radius){
  const dx=x1-x0,dy=y1-y0,length2=dx*dx+dy*dy;
  const t=length2?clamp(-(x0*dx+y0*dy)/length2,0,1):0;
  return (x0+t*dx)**2+(y0+t*dy)**2<=radius*radius;
}
const asset=name=>new URL('../../assets/'+name,import.meta.url);
let musicBlob;
function musicURL(){
  return musicBlob ||= Promise.all(Array.from({length:19},(_,i)=>fetch(asset('audio/qr-arcade/part-'+String(i).padStart(2,'0')+'.txt')).then(r=>{if(!r.ok)throw Error('audio');return r.text()}))).then(parts=>{
    const bytes=Uint8Array.from(atob(parts.join('').replace(/\s/g,'')),c=>c.charCodeAt(0));
    return new Blob([bytes],{type:'audio/mpeg'});
  }).catch(()=>{musicBlob=null;return null});
}
export function stopQRArcade(){active?.close(true)}
export function startQRArcade(button){
  prepareQRArcade();
  if(active){active.close();return}
  const dialog=button.closest('dialog'),shell=dialog?.querySelector('.case-shell');
  if(!dialog?.open||!shell)return;
  const scroll=shell.scrollTop, previousFocus=document.activeElement;
  const mobile=matchMedia('(pointer:coarse)').matches, quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const controller=new AbortController(), signal=controller.signal;
  const listen=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal});
  const overlay=document.createElement('section');
  overlay.className='qr-arcade qr-cinematic';overlay.setAttribute('aria-label','QR Studio: Pixel Invasion');overlay.setAttribute('role','region');
  overlay.innerHTML='<div class="qr-arcade-hud"><span class="qr-arcade-score">PONTOS <b>0000</b></span><span class="qr-arcade-kills">ALVOS <b>0</b></span><span class="qr-arcade-lives" aria-label="3 vidas">♥ ♥ ♥</span><span class="qr-strength">PODER <b aria-label="Poder 0 de 5">'+Array.from({length:5},(_,i)=>'<i style="--bar:'+i+'"></i>').join('')+'</b></span></div><button class="qr-arcade-control qr-arcade-pause" type="button" data-qa="pause" aria-label="Pausar">'+pauseIcon+'</button><button class="qr-pause-label" data-qa="pause" type="button" hidden aria-label="Continuar jogo">'+pauseIcon+'PAUSE</button><button class="qr-arcade-control qr-arcade-sound" type="button" data-qa="mute" aria-label="Silenciar áudio" aria-pressed="false" title="Som"></button><button class="qr-arcade-control qr-arcade-close" type="button" data-qa="exit" aria-label="Sair do jogo" title="Voltar ao case">×</button><canvas aria-label="Área do jogo" tabindex="0"></canvas><div class="qr-arcade-message" role="status"><small>QR STUDIO / SECRET ARCADE</small><strong>PIXEL INVASION</strong><button type="button" data-qa="start">JOGAR</button></div><div class="qr-arcade-hint"></div>';
  overlay.querySelector('[data-qa="mute"]').innerHTML=speakerIcon(false);
  overlay.querySelector('[data-qa="exit"]').innerHTML=closeIcon;
  const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:true});overlay.dataset.build='equilibrio-20261217';
  if(!ctx)return;
  const message=overlay.querySelector('.qr-arcade-message'),title=message.querySelector('strong'),startButton=message.querySelector('button'),hud=overlay.querySelector('.qr-arcade-hud'),scoreEl=overlay.querySelector('.qr-arcade-score b'),killsEl=overlay.querySelector('.qr-arcade-kills b'),livesEl=overlay.querySelector('.qr-arcade-lives'),hint=overlay.querySelector('.qr-arcade-hint');
  const route=document.createElement('div');
  route.className='qr-stage';
  route.setAttribute('role','progressbar');
  route.setAttribute('aria-label','Progresso da fase');
  route.innerHTML=`
    <div class="qr-stage-track">
      <div class="qr-stage-marker"><svg class="qr-stage-ship" viewBox="0 0 16 14" aria-hidden="true">
        <path fill="#031610" d="M2 0h5v2h3v2h2v1h4v4h-4v1h-2v2H7v2H2v-3H0V3h2z"/>
        <path fill="#00d084" d="M3 1h3v2h3v2h3v1h3v2h-3v1H9v2H6v2H3v-2h2V9H3V5h2V3H3z"/>
        <path fill="#bcffd6" d="M3 1h2v2H3zM3 11h2v2H3zM9 6h5v2H9zM1 4h2v1H1zM1 9h2v1H1z"/>
        <path fill="#07583b" d="M5 6h3v2H5z"/>
      </svg></div>
    </div>
    <svg class="qr-stage-cup" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="#06160f" d="M0 1h3V0h10v1h3v7h-2v1h-3v2h-1v1h3v4H3v-4h3v-1H5V9H2V8H0z"/>
      <path fill="#ffce55" fill-rule="evenodd" d="M1 2h3V1h8v1h3v5h-2v1h-2v1H9v4h3v2H4v-2h3V9H5V8H3V7H1zM2 3v3h2V3zM12 3v3h2V3z"/>
      <path fill="#fff4b2" d="M4 1h8v1H4zM5 3h2v3H5zM4 13h8v1H4z"/>
    </svg>`;
  hud.append(route);
  // A meta só muda com o combate. O marcador mantém o embalo entre acertos.
  let routeTarget=0,routeLead=0,routePosition=0;
  function paintRoute(){
    route.style.setProperty('--progress',routePosition/100);
  }
  function advanceRoute(dt){
    if(routePosition===routeTarget||dt<=0)return;
    const blend=1-Math.exp(-dt*(routeTarget===100?12:2.6));
    routeLead+=(routeTarget-routeLead)*blend;
    routePosition+=Math.min(10*dt,(routeLead-routePosition)*blend);
    if(routeTarget-routePosition<.01)routePosition=routeLead=routeTarget;
    paintRoute();
  }
  function updateRoute(){
    const q=finalBoss;
    const percent=won?100:q?100-(100-FLEET_PERCENT)*q.remaining/q.total:
      FLEET_PERCENT*Math.min(1,kills/STAGE_TARGET);
    const value=Math.floor(percent*100)/100;
    if(route.getAttribute('aria-valuenow')===String(value))return;
    routeTarget=value;
    if(!value||quiet){
      routePosition=routeLead=value;
      paintRoute();
    }
    route.setAttribute('aria-valuenow',value);
    route.setAttribute('aria-valuetext',value===100?'Fase concluída':
      value>=FLEET_PERCENT?'Chefão final, '+Math.floor((value-FLEET_PERCENT)*100/(100-FLEET_PERCENT))+'% destruído':
      kills+' de '+STAGE_TARGET+' alvos até o chefão');
  }
  function showResult(text){
    const result=message.querySelector('p')||document.createElement('p');
    result.textContent=text;
    startButton.before(result);
  }
  hint.textContent=mobile?'ARRASTE PARA PILOTAR':'WASD / SETAS · ESPAÇO';
  dialog.append(overlay);
  // A camada transparente fica acima do case e da página inteira, sem trocar de rota.
  // Navegadores sem Popover API mantêm o jogo sobre a área do próprio case.
  if(typeof overlay.showPopover==='function'){
    overlay.setAttribute('popover','manual');
    try{overlay.showPopover();overlay.classList.add('qr-arcade-viewport')}catch{overlay.removeAttribute('popover')}
  }
  const oldInert=shell.inert;shell.inert=true;button.setAttribute('aria-pressed','true');
  dialog.classList.add('qr-arcade-active');activateTheme();
  // The user gesture opens the audio context. Music is fetched only on demand.
  let ac=null,master=null,sfx=null,noise=null,track=null,objectURL=null,muted=false,closed=false,closing=false;
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);ac.resume().catch(()=>{});
    // A música conduz o jogo. Os efeitos passam por um barramento próprio, um pouco abaixo dela,
    // com compressor só para não estourar quando muitos sons coincidem.
    sfx=ac.createGain();sfx.gain.value=.9;const glue=ac.createDynamicsCompressor();glue.threshold.value=-20;glue.ratio.value=5;glue.attack.value=.003;glue.release.value=.18;sfx.connect(glue);glue.connect(master);
    noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.65),ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch{}
  const soundOn=()=>ac&&!closed&&!muted&&ac.state==='running';
  function beep(from,to,duration=.12,volume=.065,type='square',delay=0){
    if(!ac||closed||muted||ac.state!=='running')return;
    try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(Math.max(35,to),t+duration);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(sfx||master);o.start(t);o.stop(t+duration+.02);o.onended=()=>{o.disconnect();g.disconnect()};}catch(error){console.warn('Arcade audio',error)}
  }
  // Rajada de ruído filtrado: base dos sopros de item, do escudo e do estalo do tiro.
  function hiss(from,to,duration,volume,type='bandpass',delay=0,q=1.2){
    if(!soundOn()||!noise)return;
    try{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay;
    s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(.03,duration*.3));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(f);f.connect(g);g.connect(sfx||master);s.start(t,Math.random()*.3);s.stop(t+duration+.02);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};}catch{}
  }
  // Tiro contínuo: um "tic" curto e abafado, no máximo a cada 0,12 s, para não cansar.
  let lastPew=-1;
  function pew(gold=false){
    if(engineClock-lastPew<.12)return;lastPew=engineClock;
    beep(gold?1300:1500,gold?520:700,.045,gold?.006:.0045,'triangle');
  }
  // Item coletado: sopro que sobe, arpejo e um brilho agudo no fim.
  function powerSound(kind){
    const sets={P:[392,523,659,784],F:[523,784,1047],R:[440,554,659,880,1109],shield:[330,494,659,988],heart:[523,659,784,1047],master:[262,330,392,523,659,784,1047]};
    const notes=sets[kind]||sets.P,step=kind==='master'?.05:.06;
    hiss(500,kind==='master'?7000:4200,kind==='master'?.55:.32,kind==='master'?.09:.06);
    notes.forEach((f,i)=>{beep(f,f,.16,.07,'triangle',.04+i*step);beep(f*2,f*2,.08,.02,'sine',.04+i*step);});
    const end=.04+notes.length*step;
    beep(notes.at(-1)*2,notes.at(-1)*2.02,.35,.03,'sine',end);
    if(kind==='master'){beep(131,262,.6,.06,'sawtooth',.02);hiss(9000,2500,.8,.03,'highpass',end,.7);}
    if(kind==='shield')hiss(1800,600,.45,.035,'bandpass',end,4);
  }
  function victoryFanfare(){
    [523,659,784,1047].forEach((f,i)=>beep(f,f,.2,.09,'square',i*.11));
    [523,659,784].forEach(f=>beep(f,f,.9,.05,'triangle',.5));
    beep(1047,1047,1,.06,'triangle',.5);hiss(600,6000,.9,.05,'bandpass',.45,.9);
  }
  // Ruído de console 8-bit: um registrador de deslocamento (LFSR de 15 bits) segura cada valor por
  // alguns ciclos, como o canal de ruído dos chips antigos. Gerado uma vez por partida.
  let chipNoise=null;
  function chipBuffer(){
    if(chipNoise||!ac)return chipNoise;
    const sr=ac.sampleRate,len=Math.floor(sr*.9),b=ac.createBuffer(1,len,sr),d=b.getChannelData(0);
    let lfsr=1,hold=0,v=1;const period=Math.max(1,Math.round(sr/12000));
    for(let i=0;i<len;i++){
      if(--hold<=0){hold=period;const bit=(lfsr^(lfsr>>1))&1;lfsr=(lfsr>>1)|(bit<<14);v=lfsr&1?1:-1;}
      d[i]=v;
    }
    return chipNoise=b;
  }
  // Explosão de nave em pixel art: o ruído do chip desce de tom e o volume cai em degraus
  // (como os 16 níveis de volume dos consoles), com um baque grave por baixo. As grandes
  // (tanques, chefões e a nave do jogador) duram mais e ganham um segundo estouro.
  function boom(big=false){
    if(!soundOn())return;
    try{const t=ac.currentTime,dur=big?.78:.4,steps=big?14:9,vol=big?.12:.065;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=chipBuffer();
    s.playbackRate.setValueAtTime(big?1:1.35,t);
    s.playbackRate.exponentialRampToValueAtTime(big?.09:.2,t+dur);
    f.type='lowpass';f.Q.value=.7;f.frequency.setValueAtTime(big?7000:8000,t);f.frequency.exponentialRampToValueAtTime(big?350:600,t+dur);
    for(let k=0;k<=steps;k++)g.gain.setValueAtTime(vol*Math.pow(1-k/steps,1.5)+.0001,t+k*dur/steps);
    s.connect(f);f.connect(g);g.connect(sfx||master);s.start(t,Math.random()*.1);s.stop(t+dur+.02);
    s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};
    beep(big?130:200,big?32:55,big?.5:.24,big?.065:.035,'triangle');
    if(big){
      const s2=ac.createBufferSource(),g2=ac.createGain();s2.buffer=chipBuffer();s2.playbackRate.value=.5;
      g2.gain.setValueAtTime(.0001,t+.16);g2.gain.linearRampToValueAtTime(.05,t+.18);g2.gain.exponentialRampToValueAtTime(.0005,t+.6);
      s2.connect(g2);g2.connect(sfx||master);s2.start(t+.16,.3);s2.stop(t+.62);s2.onended=()=>{s2.disconnect();g2.disconnect()};
    }}catch(error){console.warn('Arcade explosion audio',error)}
  }  function milestone(){[523,659,784,1047].forEach((f,i)=>beep(f,f,.13,.10,'triangle',i*.075))}
  let musicGain=null,musicSource=null,musicBuffer=null,musicStarted=0,trackDuration=180;
  function startMusic(){if(!musicBuffer||closed||closing)return;try{musicSource?.stop()}catch{};musicSource=ac.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;musicGain=ac.createGain();musicGain.gain.value=0;musicSource.connect(musicGain);musicGain.connect(master);musicStarted=ac.currentTime;musicSource.start();musicGain.gain.setTargetAtTime(.30,ac.currentTime,.35);}
  function finishMusic(){
    if(!musicSource||!musicGain||!musicBuffer)return;
    // A batida final entra logo depois da transição. Se já chegamos lá, deixe tocar.
    const now=ac.currentTime,old=musicSource,oldGain=musicGain,length=Math.min(6,trackDuration);
    const position=(now-musicStarted)%trackDuration;
    if(trackDuration-position<=length){
      old.loop=false;
      return;
    }
    const cross=.65;
    const finale=ac.createBufferSource(),g=ac.createGain();finale.buffer=musicBuffer;finale.connect(g);g.connect(master);
    const out=new Float32Array(96),incoming=new Float32Array(96),volume=oldGain.gain.value;
    for(let i=0;i<96;i++){const angle=i/95*Math.PI/2;out[i]=volume*Math.cos(angle);incoming[i]=.30*Math.sin(angle);}
    oldGain.gain.cancelScheduledValues(now);oldGain.gain.setValueCurveAtTime(out,now,cross);
    g.gain.setValueCurveAtTime(incoming,now,cross);
    finale.start(now,Math.max(0,trackDuration-length));try{old.stop(now+cross+.05)}catch{}
    musicSource=finale;musicGain=g;
  }

  musicURL().then(async blob=>{
    if(!blob||closing||closed||!ac)return;
    try{
      const buffer=await ac.decodeAudioData(await blob.arrayBuffer());
      if(closing||closed)return;
      musicBuffer=buffer;trackDuration=buffer.duration||180;if(state==='playing'&&!won)startMusic();
    }catch{}
  });
  let W=240,H=360,frame=0,last=0,state='ready',elapsed=0,spawn=0,shot=0,nextBoss=260+Math.floor(Math.random()*180),score=0,kills=0,lives=MAX_LIVES,invul=0,level=1,overAt=0;
  let player={x:120,y:300,vx:0,bank:0,pitch:0},keys=new Set(),pointer=null,engineClock=0,lastEnemySound=-10;
  let introTime=0,endingStarted=0,endingTime=0,goldWave=0,goldDelay=0;let paused=false;let lastTank=-20;let finalBoss=null,won=false;const trophyIcon='<svg viewBox="0 0 24 24" width="72" height="72" shape-rendering="crispEdges"><path fill="#d39732" d="M2 4h5V2h10v2h5v8h-5v3h-3v4h5v3H5v-3h5v-4H7v-3H2z"/><path fill="#fff0a1" d="M7 3h10v8h-2v3H9v-3H7zM3 5h3v5H3zM18 5h3v5h-3z"/></svg>';let weapon='normal',powers=[],shield=0,shieldReserve=0,shieldFade=0,masterTime=0,masterFade=0,lastMaster=-60,lastDrop=-10,menuTarget=null,secretArmed=false,dragId=null,dragOffset=null;
  let sinceWeapon=0,sinceHeart=0,firstGoldAt=0;
  const enemies=[],bullets=[],hostile=[],particles=[],explosions=[],drops=[],stars=Array.from({length:mobile?32:58},()=>({x:Math.random(),y:Math.random(),v:rand(.035,.16),size:Math.random()<.15?2:1}));
  // Mesma nave desde o primeiro quadro; corpo, inclinação e propulsor separados.
  const sprite=playerSprite(), enemyArt=enemySprites(), enemyFlash=flashSprites(enemyArt), dropArt=dropSprites();
  let trophyArt=null,trophyCanvas=null,trophySpin=0,trophySpeed=2.2;
  dropArt.shield=dropArt.E;dropArt.master=dropArt.M;
  const goldSprite=document.createElement('canvas');goldSprite.width=sprite.width;goldSprite.height=sprite.height;const gg=goldSprite.getContext('2d');gg.drawImage(sprite,0,0);const goldPixels=gg.getImageData(0,0,goldSprite.width,goldSprite.height);for(let i=0;i<goldPixels.data.length;i+=4){const v=Math.max(goldPixels.data[i],goldPixels.data[i+1],goldPixels.data[i+2])/255;goldPixels.data[i]=Math.round(v*255);goldPixels.data[i+1]=Math.round(v*210);goldPixels.data[i+2]=Math.round(v*v*115);}gg.putImageData(goldPixels,0,0);
  let launchY,lastBlueSound=-1,hintY=Infinity,hintCovered=false;
  function resize(){
    menuTarget=null;const r=overlay.getBoundingClientRect(),oldW=W,oldH=H;
    if(!r.width||!r.height)return;
    const field=fieldSize(r.width,r.height,mobile);
    W=field.w;H=field.h;
    // O propulsor ocupa 25 pixels do jogo. A folga abaixo dele é medida na tela.
    const hintSpace=r.bottom-hint.getBoundingClientRect().top;
    hintY=H-25-Math.ceil((hintSpace+2)*H/Math.max(1,r.height));
    const bottomGap=Math.min(r.height*.13,mobile?Math.max(60,hintSpace+8):hintSpace+26);
    launchY=clamp(H-25-Math.ceil(bottomGap*H/Math.max(1,r.height)),46,H-35);
    const waiting=state==='ready'&&!secretArmed;
    if(waiting)player.y=launchY;
    if(canvas.width===W&&canvas.height===H)return;canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
    player.x=clamp(player.x/oldW*W,16,W-16);
    if(!waiting)player.y=clamp(player.y/oldH*H,45,H-18);
    if(finalBoss)layoutQRBoss(finalBoss,W,H);
    for(const list of [enemies,bullets,hostile,drops,particles,explosions,impacts]){
      for(const obj of list){if(obj.x!=null){obj.x*=W/oldW;obj.y*=H/oldH;}}
    }
    if(pointer){pointer.x*=W/oldW;pointer.y*=H/oldH;}
  }
  let shownPower=-1,shownGold=false,shownLives=-1;
  const strength=overlay.querySelector('.qr-strength b');
  function powerLevel(){return masterTime>0?5:Math.min(5,powers.length);}
  function syncStrength(){
    const n=powerLevel(),gold=masterTime>0;
    if(n===shownPower&&gold===shownGold)return;
    shownPower=n;shownGold=gold;
    strength.classList.toggle('is-master',gold);
    strength.setAttribute('aria-label',(gold?'Poder dourado ':'Poder ')+n+' de 5');
    Array.from(strength.children).forEach((bar,i)=>bar.classList.toggle('lit',i<n));
  }
  function updateHUD(){
    updateRoute();
    syncStrength();
    scoreEl.textContent=String(score).padStart(4,'0');killsEl.textContent=kills;
    if(lives===shownLives)return;
    shownLives=lives;
    livesEl.innerHTML=Array.from({length:MAX_LIVES},(_,i)=>'<span class="'+(i<lives?'':'is-lost')+'">'+heartIcon(i>=lives)+'</span>').join('');
    livesEl.setAttribute('aria-label',lives+' vidas');
  }
  function reset(secret=false){
    if(won||state==='intro'||state==='ending')return;
    sinceWeapon=sinceHeart=0;
    firstGoldAt=Math.floor(rand(38,56));
    goldWave=0;goldDelay=0;lastBlueSound=-1;resetWaves();
    for(const p of impacts)p.age=1;
    if(state==='over'||state==='ready')startMusic();
    finalBoss=null;secretArmed=false;
    const oldParticles=secret?particles.slice():[],oldX=player.x,oldY=player.y;
    score=kills=elapsed=spawn=shot=0;nextBoss=450;lastTank=-20;lastEnemySound=-10;lastDrop=-10;weapon='normal';powers=[];shield=0;shieldReserve=0;shieldFade=0;masterTime=0;masterFade=0;lastMaster=-60;lives=MAX_LIVES;level=1;invul=0;player.x=secret?oldX:W/2;player.y=secret?oldY:launchY;player.vx=0;player.bank=0;player.pitch=0;
    enemies.length=bullets.length=hostile.length=particles.length=explosions.length=drops.length=0;keys.clear();if(!secret){pointer=null;dragId=null;dragOffset=null;}state='playing';message.hidden=true;particles.push(...oldParticles);updateHUD();canvas.focus({preventScroll:true});
    beep(330,660,.22,.09,'triangle');
  }
  function burst(x,y,color,n=10){
    for(let i=0;i<n&&particles.length<(mobile?85:150);i++)particles.push({x,y,vx:rand(-65,65),vy:rand(-65,65),life:rand(.22,.55),color,size:Math.random()<.5?1:2});
  }
  function explodeEnemy(e){
    const size=e.spec.size,large=e.kind===5&&!e.mini;
    if(explosions.length<(mobile?14:24))explosions.push({x:e.x,y:e.y,size,age:0,duration:large?.68:.38,large});
    burst(e.x,e.y,'#00d084',quiet?3:large?24:9);
    burst(e.x,e.y,'#ffc46b',quiet?2:large?16:7);
    burst(e.x,e.y,'#f5ffe0',quiet?2:large?10:4);
  }
  function blueExplosion(x,y,size){
    const small=size<18;
    // Agrupa impactos vizinhos da mesma rajada sem descartar explosões de naves.
    if(small&&(explosions.length>=(mobile?12:18)||
      explosions.some(e=>e.chips&&e.age<.075&&(x-e.x)**2+(y-e.y)**2<100)))return;
    if(explosions.length>=(mobile?18:30))explosions.shift();
    const count=quiet?4:small?7:size>=40?32:20;
    const chips=[],phase=rand(0,Math.PI*2);
    for(let i=0;i<count;i++){
      const a=phase+(i+Math.random()*.65)*Math.PI*2/count;
      const reach=size*rand(.45,1.12)*(quiet?.42:1);
      chips.push({dx:Math.cos(a)*reach,dy:Math.sin(a)*reach,life:rand(.58,1),
        width:small?1+i%2:2+i%3,tone:i%3});
    }
    explosions.push({x,y,size,chips,age:0,duration:quiet?.20:small?.29:size>=40?.68:.49});
  }
  function drawBlueExplosion(e,t){
    // Núcleo de pixels, estilhaços que desaceleram e caem, do ciano ao azul profundo.
    if(t<.38){
      const r=Math.max(1,Math.round(e.size*.32*(1-t/.38)));
      rect(e.x-r,e.y-r/2,2*r,r,blues[1]);rect(e.x-r/2,e.y-r,r,2*r,blues[2]);
      rect(e.x-r/2,e.y-r/2,r,r,blues[4]);
    }
    for(const p of e.chips){
      const age=t/p.life;
      if(age>=1)continue;
      const dist=.12+.88*age*(2-age);
      const w=Math.max(1,Math.round(p.width*(1-age*.8)));
      const x=e.x+p.dx*dist,y=e.y+p.dy*dist+e.size*.35*age*age;
      const tone=Math.max(0,p.tone+2-Math.floor(age*3));
      if(w>1)rect(x+1,y+1,w,w,blues[0]);
      rect(x,y,w,w,blues[tone]);
    }
  }
  function destroyEnemy(index,source){
    const e=enemies[index];
    enemies.splice(index,1);
    if(source==='shot'){
      explodeEnemy(e);
      if(!e.swarm||elapsed-lastSwarmSound>.085){boom(e.kind>=3);lastSwarmSound=elapsed;}
      if(!e.swarm){
        streak=e.age<1.75||e.firstHit?Math.min(5,streak+1):Math.max(0,streak-1);
        lastKill=elapsed;
        if(powers.length>=2&&enemies.length<3)spawn=Math.min(spawn,.24);
      }
    }else{
      blueExplosion(e.x,e.y,e.spec.size);
      if(elapsed-lastBlueSound>.13){boom(false);lastBlueSound=elapsed;}
    }
    if(source!=='boss'){kills++;addScore(e.spec.points);if(!e.swarm)maybeDrop(e);}
  }
  function applyShieldContact(index,fromX,fromY,dt){
    if(shield<=0)return false;
    const e=enemies[index],radius=shieldReserve?RESERVE_RADIUS:SHIELD_RADIUS;
    const dx=e.x-player.x,dy=e.y-player.y;
    if(!crossesShield(fromX,fromY,-dx,-dy,e.spec.size/2+radius))return false;
    if(e.kind===3||e.kind===5){
      // Só o tempo em contato conta para o próximo ponto de dano.
      e.shieldWait=(e.shieldWait??0)-dt;
      if(e.shieldWait>1e-8)return true;
      e.shieldWait+=SHIELD_HIT_INTERVAL;
      e.hp--;
      if(e.hp>0){
        e.hit=.08;
        const scale=radius/(Math.hypot(dx,dy)||1);
        impact(player.x+dx*scale,player.y+dy*scale,true,false);
        return true;
      }
    }
    destroyEnemy(index,'shield');
    return true;
  }
  function clearBossPath(q,dt,oldX,oldY){
    // A frente do QR atinge primeiro as naves no caminho. As demais explodem
    // em sequência, de cima para baixo, antes de o QR parar para leitura.
    const sweep=H*clamp((q.age/q.intro-.18)/.45,0,1);
    for(let i=enemies.length-1;i>=0;i--){
      const e=enemies[i],r=e.spec.size/2,fromY=oldY-e.y;
      if(e.y<H-r)e.y+=e.v*dt*.35;
      const touches=e.x+r>=q.x-9&&e.x-r<=q.x+q.size+9&&e.y+r>=q.y-8&&e.y-r<=q.y+q.size+8;
      if(touches||e.y-r<=sweep||q.age>=q.intro)destroyEnemy(i,'boss');
      else applyShieldContact(i,oldX-e.x,fromY,dt);
    }
  }
  function drawExplosions(dt){
    for(let i=explosions.length-1;i>=0;i--){
      const e=explosions[i];e.age+=dt;const t=e.age/e.duration;
      if(t>=1){explosions.splice(i,1);continue;}
      if(e.chips){drawBlueExplosion(e,t);continue;}
      const radius=Math.max(3,Math.round(e.size*(.18+t*.65))),step=Math.max(2,Math.round(e.size/11));
      const colors=t<.18?['#fffce0','#ffe5a0','#ffab56']:t<.5?['#ffe6a0','#ff9e42','#e95b32']:['#ffb24e','#b95535','#305c40'];
      ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*2.4);
      for(let n=0;n<12;n++){const angle=n*Math.PI/6,rr=radius*(n%2?.8:1);rect(e.x+Math.cos(angle)*rr-step,e.y+Math.sin(angle)*rr-step,step*2,step*2,colors[n%3]);}
      if(t<.45){const r=Math.max(2,Math.round(radius*(1-t)*.55));rect(e.x-r,e.y-r/2,r*2,r,colors[1]);rect(e.x-r/2,e.y-r,r,r*2,colors[1]);rect(e.x-r/2,e.y-r/2,r,r,colors[0]);}
      ctx.restore();
    }
  }
  function addScore(value){
    const old=score;score+=value;updateHUD();if(Math.floor(score/100)>Math.floor(old/100)){milestone();hud.classList.remove('qr-achieve');void hud.offsetWidth;hud.classList.add('qr-achieve')}
  }
  // Um único registro por impacto. Os estilhaços são desenhados a partir da idade,
  // sem enfileirar partículas independentes nem juntar tiros próximos.
  const impacts=Array.from({length:56},()=>({age:1}));
  let impactIndex=0;
  function impact(x,y,blue,big){
    const p=impacts[impactIndex++%impacts.length];
    p.x=x;p.y=y;p.blue=blue;p.size=big?9:6;p.age=0;
  }
  function drawImpacts(dt){
    for(const p of impacts){
      if(p.age>=.21)continue;
      const t=p.age/.21,r=p.size*t*(2-t);
      p.age+=dt;
      const light=p.blue?'#adf1ff':'#fff2a3',mid=p.blue?'#39afff':'#ffae36',dark=p.blue?'#1b62e6':'#fb5526';
      if(t<.38){
        rect(p.x-2,p.y-1,5,3,mid);rect(p.x-1,p.y-2,3,5,light);
      }
      for(let i=0;i<(quiet?3:7);i++){
        const a=i*2.4+p.x,reach=r*(i%2?.72:1);
        rect(p.x+Math.cos(a)*reach,p.y+Math.sin(a)*reach,t<.5?2:1,1,t>.65?dark:i%2?mid:light);
      }
    }
  }
  function advanceHostile(dt,oldX,oldY){
    const radius=shield>0?(shieldReserve?RESERVE_RADIUS:SHIELD_RADIUS):0;
    for(let i=hostile.length-1;i>=0;i--){
      const b=hostile[i],dx=b.vx*dt,dy=b.vy*dt;
      const t=contact(b.x-oldX,b.y-oldY,dx-player.x+oldX,dy-player.y+oldY,radius);
      if(t>=0){
        hostile.splice(i,1);
        impact(b.x+dx*t,b.y+dy*t,radius>0,b.tank);
        if(!radius)lose(true);
        continue;
      }
      b.x+=dx;b.y+=dy;
      if(b.y< -5||b.y>H+5||b.x< -8||b.x>W+8)hostile.splice(i,1);
    }
  }
  function lose(projectile=false){
    // A proteção inicial não usa a piscada de dano.
    if(elapsed<1||invul>0||state!=='playing')return;
    if(masterTime>0)return;
    if(shield>0){beep(880,440,.08,.025,'triangle');return;} if(powers.length>1){powers.pop();weapon=powers.at(-1)||'normal';invul=1.3;}else{lives--;invul=2;}updateHUD();boom(!projectile);if(!projectile)burst(player.x,player.y,'#d9ffbd',quiet?5:22);
    if(lives<=0){state='over';overAt=0;title.textContent='GAME OVER';showResult('Total: '+score+' · '+kills+' alvos');startButton.textContent='JOGAR NOVAMENTE';message.hidden=false;beep(330,85,.6,.1,'triangle')}
  }
  function weaponDrop(){
    const available=['P','F','R'].filter(p=>powers.filter(v=>v===p).length<3&&!drops.some(d=>d.type===p));
    return available.length?available[Math.floor(Math.random()*available.length)]:null;
  }
  function desktopDrop(e){
    // Conta abates elegíveis, sem consumir a garantia quando a tela está cheia.
    const hurt=lives<MAX_LIVES,critical=lives===1;
    const hasHeart=drops.some(d=>d.type==='heart');
    const hasWeapon=drops.some(d=>powerSpecs[d.type]);
    if(hurt&&!hasHeart)sinceHeart++;
    if(!hasWeapon)sinceWeapon++;
    if(drops.length>=3)return;
    const needHeart=hurt&&!hasHeart&&sinceHeart>=(critical?4:8);
    const needWeapon=!hasWeapon&&sinceWeapon>=(powers.length?10:6);
    const canGold=masterTime<=0&&elapsed-lastMaster>=40&&!drops.some(d=>d.type==='master');
    const canShield=(!shield||!shieldReserve)&&!drops.some(d=>d.type==='shield');
    const weaponChance=e.kind>=3?.14:.08;
    if(needHeart)return 'heart';
    if(canGold&&((lastMaster<0&&kills>=firstGoldAt)||Math.random()<.01))return 'master';
    if(needWeapon||e.kind===5){
      const weapon=weaponDrop();
      if(weapon)return weapon;
      if(e.kind===5)return hurt&&!hasHeart?'heart':canShield?'shield':null;
    }
    if(elapsed-lastDrop<1.6)return;
    if(hurt&&!hasHeart&&Math.random()<(critical?.26:.15))return 'heart';
    if(!hasWeapon&&powers.length<9&&Math.random()<weaponChance)return weaponDrop();
    if(canShield&&Math.random()<(shield?.008:.03))return 'shield';
    if(!hurt&&!hasHeart&&Math.random()<(e.kind>=3?.13:.09))return 'heart';
  }
  function maybeDrop(e){
    if(state!=='playing')return;
    let type;
    if(!mobile){
      type=desktopDrop(e);
      if(type==='heart')sinceHeart=0;
      if(powerSpecs[type])sinceWeapon=0;
    }else{
      if(drops.length>=3)return;
      const roll=Math.random(),heartChance=e.kind===5?.20:e.kind>=3?.10:e.kind>=1?.07:.05;
      const powerChance=e.kind===5?1:e.kind>=3?.12:e.kind>=1?.08:.06;
      if(lives<MAX_LIVES&&roll<heartChance)type='heart';
      else if(masterTime<=0&&elapsed-lastMaster>=40&&!drops.some(d=>d.type==='master')&&((lastMaster<0&&kills>=firstGoldAt)||roll>.99))type='master';
      else if(!drops.some(d=>d.type==='shield')&&(shield<=0?roll<heartChance+.035:shieldReserve===0&&roll<.008))type='shield';
      else if(e.kind===5||(elapsed-lastDrop>2.8&&roll<(lives<MAX_LIVES?heartChance:0)+powerChance)){
        type=weaponDrop()||(lives<MAX_LIVES&&!drops.some(d=>d.type==='heart')?'heart':shield<=0&&!drops.some(d=>d.type==='shield')?'shield':null);
      }
      // Com a vida cheia, o coração de bônus só entra se nenhum outro item saiu.
      if(!type&&lives===MAX_LIVES&&!drops.some(d=>d.type==='heart')&&Math.random()<heartChance)type='heart';
    }
    if(type==='master')lastMaster=elapsed;
    if(type){drops.push({type,x:e.x,y:e.y,age:0,phase:Math.random()*6.28});lastDrop=elapsed;}
  }
  function collectDrop(d){
    if(d.type==='heart'){
      if(lives<MAX_LIVES){lives++;updateHUD();}
      else addScore(FULL_HEART_POINTS);
      powerSound('heart');
      burst(d.x,d.y,'#00d084',quiet?4:12);
    }else if(d.type==='master'){masterTime=8;masterFade=1;shot=0;swarmClock=.5;swarmWave=0;afterglow=1.6;syncStrength();goldWave=2;goldDelay=.6;powerSound('master');burst(d.x,d.y,'#ffe28a',quiet?6:26);
    }else if(d.type==='shield'){if(shield>0){shieldReserve=1;}else{shield=8;shieldFade=1;}powerSound('shield');burst(d.x,d.y,'#bcffd6',quiet?4:14);
    }else{
      if(!powerSpecs[d.type]||powers.filter(p=>p===d.type).length>=3){if(lives<MAX_LIVES){lives++;updateHUD();}return;}weapon=d.type;powers.push(weapon);syncStrength();
      
      
      shot=Math.min(shot,.06);
      powerSound(weapon);
      burst(d.x,d.y,powerSpecs[weapon].color,quiet?4:14);
    }
  }
  let wave=0,sideSign=1,streak=0,lastKill=-10,swarmWave=0,swarmClock=0,afterglow=0,lastSwarmSound=-1;
  function resetWaves(){
    wave=streak=swarmWave=swarmClock=afterglow=0;sideSign=1;lastKill=-10;lastSwarmSound=-1;
  }
  function spawnBee(intensity){
    const kind=Math.floor(Math.random()*3),size=14+kind*2+Math.floor(Math.random()*3),r=size/2;
    const spec={...enemySpecs[kind],size,hp:1+Math.round(intensity*1.5),speed:0,points:10};
    const roll=Math.random(),side=roll<.3?-1:roll<.6?1:0;
    const x=side<0?-r-rand(2,20):side>0?W+r+rand(2,20):rand(r,W-r);
    const y=side?rand(-r,H*.45):-r-rand(2,30);
    const speed=rand(78,118)*(mobile?.9:1),a=Math.atan2(player.y-y,player.x-x)+rand(-.6,.6);
    enemies.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,speed,base:rand(0,6.28),buzz:rand(5,9),homing:rand(.9,1.6),
      age:0,kind,mini:true,spec,orbital:false,orbs:null,swarm:true,bee:true,visible:0,hp:spec.hp,v:0,fire:9,angle:0,hit:0});
  }
  function addWave(kind,spec,count,side,curve,mini=false,orbital=false,swarm=false){
    const r=spec.size/2;
    const focus=swarm||count>1||Math.random()<.4;
    const spread=swarm?Math.min(48,W*.14):W*.17;
    const center=focus?clamp(player.x+rand(-spread,spread),r+3,W-r-3):rand(r+3,W-r-3);
    for(let j=0;j<count;j++){
      const path=entry(W,H,r,side,j,count,center,curve,swarm);
      enemies.push({...path,base:rand(0,6.28),age:0,kind,mini,spec,orbital,
        orbs:orbital?[2,2,2]:null,swarm,visible:0,hp:spec.hp,v:(spec.speed+Math.min(level,10)*1.8)*(swarm?rand(.81,1.19):1),
        fire:rand(.8,1.7)+j*.18,angle:0,hit:0});
    }
  }
  function spawnFleet(dt){
    const power=Math.min(5,powers.length);
    if(elapsed-lastKill>2)streak=0;
    const gold=masterTime>0;
    if(!gold)afterglow=Math.max(0,afterglow-dt);
    const intensity=gold?1:afterglow/1.6;
    if(intensity>0){
      // Enxame: cada nave entra sozinha, de um ponto e num instante próprios, e persegue a nave
      // em zigue-zague, como abelhas. Mais densas no auge do poder dourado, rareando no fim.
      swarmClock-=dt;
      let room=(mobile?24:34)-enemies.length-goldWave;
      while(swarmClock<=0&&room-->0){spawnBee(intensity);swarmWave++;swarmClock+=rand(.06,.16)/Math.max(.35,intensity);}
      if(swarmClock<0)swarmClock=0;
    }
    if(spawn>0)return;
    const plan=wavePlan(power,streak,level,W,enemies.length);
    if(enemies.length>=plan.limit)return;
    const tankAllowed=elapsed-lastTank>=(power>=4?7:12)&&!enemies.some(e=>e.kind===3||e.kind===5);
    let kind;
    if(score>=nextBoss&&tankAllowed){
      kind=5;nextBoss=score+650+Math.floor(Math.random()*350);beep(175,350,.45,.12,'square');
    }else{
      const chance=Math.random(),tier=Math.min(1,elapsed/45+score/400);
      kind=chance<.40-tier*.10?0:chance<.59?1:chance<.83?2:chance<.91?3:4;
      if(kind===3&&!tankAllowed)kind=2;
    }
    const mini=kind===3&&Math.random()<.80,orbital=kind===3&&!mini&&Math.random()<.65;
    const heavy=kind===3||kind===5;
    if(heavy)lastTank=elapsed;
    const spec=mini?{...enemySpecs[kind],size:22,hp:2,points:20,speed:29,rate:2,spread:1}:enemySpecs[kind];
    const side=!heavy&&wave%3===2?sideSign:0;
    if(side)sideSign*=-1;
    const group=power>=2&&kind<3&&wave%4===1;
    const count=Math.min(plan.limit-enemies.length,group?(power>=4?3:2):1);
    addWave(kind,spec,count,side,group?wave%8===1:wave%2===0,mini,orbital);
    // Pequena folga no PC enquanto a nave ainda está pouco equipada.
    const recovery=!mobile&&!gold&&power<2?(power===0?1.15:1.08):1;
    wave++;spawn=plan.interval*(1+.25*(count-1))*recovery;
  }
  function fire(){
    let p=0,f=0,r=0;
    for(const type of powers){if(type==='P')p++;else if(type==='F')f++;else if(type==='R')r++;}
    const volley=masterTime>0?7:(p?2*p+1:0)+(f?2*f+1:0)+(r?r+1:0);
    if(bullets.length+volley>(mobile?120:180))return;
    const add=(offset,vx,vy,damage=1,converge=0,thick=1,mode=weapon)=>bullets.push({x:player.x+offset,y:player.y-14,vx,vy,damage,converge,age:0,mode,thick});
    if(masterTime>0){for(let n=-3;n<=3;n++)add(n*4,n*23,-310,2,0,2,'M');pew(true);return;}
    if(!powers.length)add(0,0,-195);
    if(p)for(let n=-p;n<=p;n++)add(n*4,n*45,-205,1+p*.5,0,p,'P');
    if(f)for(let n=-f;n<=f;n++)add(n*8,-n*42,-240,1+f*.5,.22,f,'F');
    if(r)for(let n=0;n<r+1;n++)add((n-r/2)*5,0,-275,1+r*.5,0,r,'R');
    pew();
  }
  function winFinal(){
    try{finishMusic()}catch(error){
      // Uma falha de áudio não deve prender o jogador no último quadro do chefão.
      try{musicSource?.stop()}catch{}
      console.warn('Arcade music',error);
    }
    shield=shieldReserve=shieldFade=masterTime=masterFade=invul=0;
    syncStrength();player.x=W/2;player.y=launchY;player.bank=0;
    finalBoss=null;enemies.length=hostile.length=bullets.length=drops.length=0;
    won=true;state='ready';secretArmed=false;pointer=null;dragId=null;dragOffset=null;keys.clear();menuTarget=null;
    updateRoute();
    message.classList.add('qr-victory');
    title.textContent='PARABÉNS!';showResult('VOCÊ CONCLUIU O DESAFIO!');
    // Troféu 3D: 32 quadros pré-renderizados, desenhados a cada quadro do jogo (ver draw()).
    trophyArt||=trophyFrames(32,40);
    startButton.innerHTML='<canvas class="qr-trophy-3d" width="40" height="40" aria-hidden="true"></canvas>';
    trophyCanvas=startButton.querySelector('canvas');trophySpin=0;trophySpeed=quiet?0:2.4;
    startButton.setAttribute('aria-label','Troféu');
    message.hidden=false;victoryFanfare();
  }
  function paintTrophy(dt){
    if(!trophyCanvas||!trophyArt)return;
    // Depois do acerto o giro dispara e desacelera até o ritmo de vitrine.
    trophySpeed+=((quiet?0:2.4)-trophySpeed)*(1-Math.exp(-dt*1.4));
    trophySpin=(trophySpin+trophySpeed*dt)%(Math.PI*2);
    const g=trophyCanvas.getContext('2d'),frameIndex=Math.floor(trophySpin/(Math.PI*2)*trophyArt.length)%trophyArt.length;
    g.clearRect(0,0,40,40);g.drawImage(trophyArt[frameIndex],0,0);
  }
  // Placa que leva o tiro: sobe um pouco, acelera para o lado e cai girando (abertura e vitória).
  function flyAway(el,dir,rect,spin){if(quiet||!el.animate){el.remove();return}const frames=[],n=72,duration=1550,dist=dir*Math.min(innerWidth*.6,520),drop=innerHeight-rect.top+40,lift=Math.min(120,innerHeight*.14);for(let k=0;k<=n;k++){const t=k/n,x=dist*(1-Math.pow(1-t,1.7)),y=-lift*2*t+(drop+lift*2)*t*t,angle=spin*(.25*t+.75*t*t);frames.push({offset:t,transform:'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+angle.toFixed(1)+'deg) scale('+(1-.14*t).toFixed(3)+')',opacity:t<.5?1:Math.max(0,1-(t-.5)/.5)});}el.animate(frames,{duration,easing:'linear',fill:'forwards'}).finished.then(()=>el.remove()).catch(()=>el.remove())}
  // Cópia solta da placa de mensagem, na mesma posição e com o mesmo fundo.
  function looseMessage(){
    const r=message.getBoundingClientRect(),back=message.cloneNode(true);
    back.querySelector('button')?.remove();back.removeAttribute('role');back.setAttribute('aria-hidden','true');
    back.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;transform:none;margin:0;z-index:8;pointer-events:none';
    back.style.backgroundColor=getComputedStyle(message).backgroundColor;
    overlay.append(back);return {back,r};
  }
  function exitInterface(victory){
    if(quiet)return;
    const duration=victory?760:350;
    // translate preserva a centralização própria de cada layout.
    overlay.querySelectorAll('.qr-arcade-hud,.qr-arcade-control,.qr-arcade-hint,.qr-pause-label').forEach((el,i)=>{
      if(el.hidden)return;
      const down=el===hint;
      el.animate([{translate:'0 0'},{translate:down?'0 14px':'0 -18px',opacity:0}],
        // Na vitória o placar espera o troféu chegar à taça da barra de progresso.
        {duration,delay:victory?2500+i*70:i*18,easing:'ease-in-out',fill:'forwards'});
    });
    // Na vitória a placa é derrubada pelo tiro (endVictory); aqui só a saída comum.
    if(!message.hidden&&!victory)message.animate([
      {translate:'0 0',opacity:1},
      {translate:'0 -24px',opacity:0}
    ],{duration:victory?880:380,easing:'ease-in-out',fill:'forwards'});
  }
  const outroSeconds=quiet?.32:4.8;
  function endVictory(){
    if(!won||state!=='ready'||closing||closed)return;
    state='ending';endingStarted=performance.now();endingTime=0;bullets.length=0;secretArmed=false;
    pointer=null;dragId=null;dragOffset=null;keys.clear();
    exitInterface(true);
    const cup=route.querySelector('.qr-stage-cup');
    if(!quiet&&trophyCanvas){
      // O troféu salta, gira rápido e voa em arco até a taça da barra de progresso,
      // encolhendo até o tamanho dela. Só então o placar sai e a tela escurece.
      const tr=trophyCanvas.getBoundingClientRect(),or=overlay.getBoundingClientRect(),cr=canvas.getBoundingClientRect();
      trophyCanvas.style.cssText='position:absolute;left:'+(tr.left-or.left)+'px;top:'+(tr.top-or.top)+'px;width:'+tr.width+'px;height:'+tr.height+'px;z-index:20;pointer-events:none;image-rendering:pixelated';
      overlay.append(trophyCanvas);startButton.style.visibility='hidden';
      trophySpeed=16;
      // A placa de trás leva o tiro e cai para o lado, como a placa do início.
      {const {back,r}=looseMessage();message.style.visibility='hidden';flyAway(back,-1,r,-75);}
      const x=(tr.left+tr.width/2-cr.left)*W/cr.width,y=(tr.top+tr.height/2-cr.top)*H/cr.height;
      for(let i=0;i<70;i++)particles.push({x,y,vx:rand(-85,85),vy:rand(-95,15),life:rand(1.6,3),color:['#ffe28a','#00d084','#bcffd6'][i%3],size:i%3+1});
      const target=cup?.getBoundingClientRect();
      const ex=target?target.left+target.width/2-(tr.left+tr.width/2):0;
      const ey=target?target.top+target.height/2-(tr.top+tr.height/2):-(tr.top+tr.height);
      const endScale=target?Math.max(.1,target.width/tr.width):.3,popY=-Math.min(36,cr.height*.05);
      const cx=ex*.3,cy=Math.min(popY,ey)-Math.min(110,cr.height*.16);
      const frames=Array.from({length:81},(_,k)=>{
        const t=k/80;let px,py,sc,op=1;
        if(t<.28){const u=t/.28,e=Math.sin(u*Math.PI/2);px=0;py=popY*e;sc=1+.2*e;}
        else{const u=(t-.28)/.72,e=u*u*(3-2*u),m=1-e;
          px=2*m*e*cx+e*e*ex;py=m*m*popY+2*m*e*cy+e*e*ey;sc=1.2+(endScale-1.2)*e;op=u>.9?Math.max(0,(1-u)/.1):1;}
        return {offset:t,transform:'translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) scale('+sc.toFixed(3)+')',opacity:op};
      });
      const flight=trophyCanvas.animate(frames,{duration:2300,easing:'linear',fill:'forwards'});
      flight.finished.then(()=>{
        if(!cup||closed)return;
        cup.animate([{scale:1},{scale:1.9,filter:'drop-shadow(0 0 6px #ffe28a)'},{scale:1}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'});
        const cr2=canvas.getBoundingClientRect(),c2=cup.getBoundingClientRect();
        const gx=(c2.left+c2.width/2-cr2.left)*W/cr2.width,gy=(c2.top+c2.height/2-cr2.top)*H/cr2.height;
        for(let i=0;i<26;i++)particles.push({x:gx,y:gy,vx:rand(-60,60),vy:rand(-60,30),life:rand(.6,1.3),color:i%2?'#ffe28a':'#fff7d6',size:1+i%2});
        beep(1568,1568,.3,.06,'triangle');beep(2093,2093,.4,.04,'sine',.06);
      }).catch(()=>{});
    }
    hiss(900,6000,.7,.06,'bandpass',0,.9);
    overlay.animate([{opacity:1},{opacity:0}],{delay:quiet?0:3200,duration:quiet?320:1500,easing:'ease-in-out',fill:'forwards'});
  }
  // Durante a entrada e a proteção, o QR ainda está inteiro. Depois, só os
  // blocos no caminho do nariz, do corpo e das asas limitam a subida.
  function constrainShip(q,oldY){
    if(q.age<q.intro||q.shield>0){
      player.y=Math.max(player.y,Math.min(H-19,q.y+q.size+19));
      return;
    }
    const {cell,n,tiles}=q,dx=player.x-q.x;
    const first=Math.max(0,Math.floor((dx-19)/cell));
    const last=Math.min(n-1,Math.floor((dx+19)/cell));
    const bottom=Math.min(n-1,Math.floor((Math.max(oldY,player.y)+14-q.y)/cell));
    for(let row=bottom;row>=0;row--){
      const edge=q.y+(row+1)*cell;
      if(edge+19<=player.y)break;
      for(let col=first;col<=last;col++){
        if(!tiles[row*n+col])continue;
        const distance=Math.abs(dx-(col+.5)*cell)-cell/2;
        const clearance=distance<5?19:distance<11?8:2;
        player.y=Math.max(player.y,Math.min(H-19,edge+clearance));
      }
    }
  }
  function spinnerAngle(e){
    const step=Math.PI/16;
    return Math.round(e.angle/step)*step;
  }
  function fireSpinner(e,radius){
    const start=spinnerAngle(e),speed=54+Math.min(level,10)*2;
    for(let i=0;i<8;i++){
      const angle=start+i*Math.PI/4,dx=Math.cos(angle),dy=Math.sin(angle);
      hostile.push({x:e.x+dx*radius,y:e.y+dy*radius,vx:dx*speed,vy:dy*speed});
    }
  }
  function tick(dt){
    if(state==='intro'){
      introTime+=dt;
      const t=clamp((introTime-.45)/1.55,0,1);
      player.x=W/2;
      player.y=launchY+(H+45-launchY)*(1-t*t*(3-2*t));
      if(introTime>=2.05)overlay.classList.add('qr-cinematic-menus');
      if(introTime>=3.7){
        state='ready';
        startButton.disabled=false;
        overlay.classList.remove('qr-cinematic','qr-cinematic-menus');
      }
      return;
    }
    if(state==='ending'){
      endingTime=(performance.now()-endingStarted)/1000;
      if(endingTime>=outroSeconds)close(true);
      return;
    }
    if(state==='over'){overAt+=dt;if(overAt>14)close();return}
    if(state!=='playing'&&state!=='ready')return;
    if(finalBoss&&finalBoss.remaining===0){
      const q=finalBoss;
      q.collapse+=dt;
      if(!quiet){
        const t=Math.min(1,q.collapse/.6),ease=t*t*(3-2*t);
        player.x=q.returnX+(W/2-q.returnX)*ease;
        player.y=q.returnY+(launchY-q.returnY)*ease;
        player.bank=q.returnBank*(1-ease);
      }
      if(q.collapse>=(quiet?.18:.6))winFinal();
      return;
    }
    if(state==='playing')elapsed+=dt;
    // A pressão cresce com o avanço da fase (abates), não com os pontos: antes, o nível máximo
    // chegava antes da metade do caminho e o resto da fase ficava no limite.
    level=1+Math.floor(9*Math.min(1,kills/STAGE_TARGET));invul=Math.max(0,invul-dt);
    // O dourado corre sempre; o escudo azul fica parado enquanto ele dura e só então volta a gastar.
    masterTime=Math.max(0,masterTime-dt);if(masterTime<=0)shield=Math.max(0,shield-dt);if(shield<=0&&shieldReserve){shieldReserve=0;shield=8;shieldFade=1;}if(masterTime<=0)masterFade=Math.max(0,masterFade-dt*2.8);if(shield<=0)shieldFade=Math.max(0,shieldFade-dt*2.8);
    syncStrength();
    if(state==='ready'&&!secretArmed)return;
    const dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
    const dy=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
    const oldX=player.x,oldY=player.y;
    if(pointer){const a=1-Math.exp(-dt*16);player.x+=(pointer.x-player.x)*a;player.y+=(pointer.y-player.y)*a}
    else{player.x+=dx*105*Math.max(1,W/480)*dt;player.y+=dy*105*dt}
    player.x=clamp(player.x,15,W-15);player.y=clamp(player.y,46,H-19);player.vx=(player.x-oldX)/Math.max(.001,dt);
    player.bank+=(clamp(player.vx/105,-1,1)*.22-player.bank)*(1-Math.exp(-dt*9));
    player.pitch+=(clamp(-(player.y-oldY)/Math.max(.001,dt)/105,-1,1)-player.pitch)*(1-Math.exp(-dt*8));
    if(finalBoss){
      advanceQRBoss(finalBoss,dt,W,H);
      constrainShip(finalBoss,oldY);
    }
    shot-=dt;if((!finalBoss||finalBoss.age>=finalBoss.intro)&&(state==='ready'?secretArmed:(mobile||pointer||keys.has('Space')))&&shot<=0){fire();shot=masterTime>0?.075:Math.max(.065,.16-powers.filter(p=>p==='R').length*.032)}
    if(state==='ready'){
      if(!menuTarget){const r=startButton.getBoundingClientRect(),c=canvas.getBoundingClientRect();menuTarget={x:(r.left-c.left)*W/c.width,y:(r.top-c.top)*H/c.height,w:r.width*W/c.width,h:r.height*H/c.height};}
      for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.y+=b.vy*dt;b.x+=b.vx*dt;const m=menuTarget;if(b.x>=m.x&&b.x<=m.x+m.w&&b.y<=m.y+m.h&&b.y-b.vy*dt>=m.y){
        if(won){endVictory();return;}
        const r=message.getBoundingClientRect(),c=canvas.getBoundingClientRect();for(let j=0;j<10;j++)burst((r.left-c.left+Math.random()*r.width)*W/c.width,(r.top-c.top+Math.random()*r.height)*H/c.height,'#00d084',4);
        const br=startButton.getBoundingClientRect(),clone=startButton.cloneNode(true),back=message.cloneNode(true);
        clone.removeAttribute('data-qa');
        clone.tabIndex=-1;
        clone.setAttribute('aria-hidden','true');
        back.querySelector('button')?.remove();
        back.removeAttribute('role');
        back.setAttribute('aria-hidden','true');
        back.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;transform:none;margin:0;z-index:8;pointer-events:none';
        clone.style.cssText='position:fixed;left:'+br.left+'px;top:'+br.top+'px;width:'+br.width+'px;height:'+br.height+'px;z-index:9;pointer-events:none';
        // O botão solto sai do painel e perde os estilos do seletor original.
        const look=getComputedStyle(startButton);
        for(const prop of ['backgroundColor','color','border','borderRadius','padding','boxShadow','clipPath','fontSize','fontWeight','lineHeight','letterSpacing']){
          clone.style[prop]=look[prop];
        }
        back.style.backgroundColor=getComputedStyle(message).backgroundColor;
        overlay.append(back,clone);
        // Os dois pedaços do painel saem em arco suave, sem quicar: sobem um pouco, aceleram
        // para os lados e caem girando, desaparecendo na segunda metade do percurso.
        const fly=flyAway;fly(clone,1,br,160);fly(back,-1,r,-75);reset(true);spawn=1.65;boom(true);return;}if(b.y<0)bullets.splice(i,1);}return;
    }
    spawn-=dt;
    if(kills>=STAGE_TARGET&&!finalBoss){
      hostile.length=bullets.length=0;
      finalBoss=createQRBoss(W,H);
      beep(110,220,.6,.08,'square');
    }
    if(finalBoss){
      const q=finalBoss;
      if(enemies.length)clearBossPath(q,dt,oldX,oldY);
      if(q.age<q.intro){
        bullets.length=0;
        for(const d of drops)d.y=Math.max(d.y,q.y+q.size+12);
        return;
      }
      // Solta pequenos fragmentos dos módulos que ainda existem.
      if(!quiet&&q.remaining<q.total*.45&&q.age>=q.nextBurst){
        let i=Math.floor(Math.random()*q.total);
        while(!q.tiles[i])i=(i+1)%q.total;
        blueExplosion(q.x+(i%q.n+.5)*q.cell,q.y+(Math.floor(i/q.n)+.5)*q.cell,12);
        q.nextBurst=q.age+.12+.42*q.remaining/q.total;
      }
      // Três fases conforme o QR perde blocos: cortina reta; cortina alternada com tiros
      // mirados; e, no fim, um leque que sai do centro. Sempre com espaço para desviar.
      if(q.shield<=0&&q.fire<=0){
        const hp=q.remaining/q.total,cap=mobile?30:42,ports=qrBossPorts(q);
        q.volley=(q.volley||0)+1;
        if(hp>.66||q.volley%2){
          for(const port of ports)if(hostile.length<cap)hostile.push({...port,vy:62+(1-hp)*22});
        }else{
          for(const p of [ports[1],ports[2],ports[3]]){
            if(!p||hostile.length>=cap)continue;
            const dx=player.x-p.x,dy=Math.max(40,player.y-p.y),l=Math.hypot(dx,dy);
            hostile.push({x:p.x,y:p.y,vx:dx/l*80,vy:dy/l*80,tank:true});
          }
        }
        if(hp<.33&&q.volley%3===0){
          const cx=q.x+q.size/2,cy=q.y+q.size+4;
          for(let k=0;k<7&&hostile.length<cap;k++){const a=Math.PI*(.18+.64*k/6);hostile.push({x:cx,y:cy,vx:Math.cos(a)*56,vy:Math.sin(a)*56,tank:true});}
        }
        q.fire=hp>.66?1.5:hp>.33?1.25:1.05;
        if(elapsed-lastEnemySound>.1){beep(220,90,.12,.03,'square');lastEnemySound=elapsed;}
      }
    }
    if(!finalBoss&&goldWave>0){
      goldDelay-=dt;
      if(goldDelay<=0){
        const spec={...enemySpecs[3],size:32,hp:4};
        enemies.push({x:goldWave===2?W*.25:W*.75,y:-20,base:rand(0,6.28),visible:0,
          age:0,kind:3,mini:false,spec,hp:spec.hp,v:48,fire:1.2,angle:0,hit:0});
        goldWave--;goldDelay=.65;lastTank=elapsed;
      }
    }
    if(!finalBoss)spawnFleet(dt);
    for(let i=enemies.length-1;i>=0;i--){
      const e=enemies[i],spec=e.spec,radius=spec.size/2;
      const fromX=oldX-e.x,fromY=oldY-e.y;
      e.age+=dt;e.hit=Math.max(0,e.hit-dt);
      if(e.bee){
        // Abelha: puxa para a nave com inércia e zigue-zague lateral; depois de passar, segue reto.
        const dx=player.x-e.x,dy=player.y-e.y,dist=Math.hypot(dx,dy)||1;
        if(e.age<e.homing*3&&dy>-20){
          const wob=Math.sin(e.age*e.buzz+e.base)*.9,tx=dx/dist,ty=dy/dist,k=1-Math.exp(-dt*e.homing*2.2);
          e.vx+=((tx-ty*wob)*e.speed-e.vx)*k;e.vy+=((ty+tx*wob)*e.speed-e.vy)*k;
        }
        e.x+=e.vx*dt;e.y+=e.vy*dt;
        if(e.x< -40||e.x>W+40||(e.y< -70&&e.age>2)){enemies.splice(i,1);continue;}
      }else{e.y+=e.v*dt;
      if(e.route)advanceEntry(e,W);
      else{
        const sway=e.kind===1?42:e.kind===2?48:e.kind===4?34:18;
        const aim=e.kind===4?clamp((player.x-e.x)*.4,-25,25):0;
        e.x=clamp(e.x+(Math.sin(e.age*(e.kind===2?3.5:2)+e.base)*sway+aim)*dt,radius,W-radius);
      }}
      if(e.x>=radius&&e.x<=W-radius&&e.y>=radius)e.visible=(e.visible||0)+dt;
      if(e.swarm&&masterTime<=0)e.hp=Math.min(e.hp,1+Math.round(afterglow*1.25));
      if(e.kind===1&&!quiet)e.angle+=dt*2.1;
      if(e.kind===5&&e.y>H*.24)e.y=H*.24;
      if(applyShieldContact(i,fromX,fromY,dt))continue;
      if(e.y>H+radius){enemies.splice(i,1);continue}
      if(Math.abs(e.x-player.x)<radius+9&&Math.abs(e.y-player.y)<radius+10){if(e.swarm&&masterTime>0){destroyEnemy(i,'shot');continue;}if(e.kind!==5)enemies.splice(i,1);lose();continue}
      if(e.swarm||!e.visible)continue;
      e.fire-=dt;
      const spinner=e.kind===1,limit=mobile?32:56;
      const canFire=spinner?e.y<H-radius&&Math.hypot(e.x-player.x,e.y-player.y)>radius+28:e.y<player.y-18;
      if(e.fire<=0&&e.y>Math.max(24,radius+4)&&canFire&&hostile.length+(spinner?8:1)<=limit){
        if(spinner)fireSpinner(e,radius);
        else{
          const count=spec.spread,aimX=clamp((player.x-e.x)*.32,-45,45);
          for(let n=0;n<count&&hostile.length<limit;n++){
            hostile.push({tank:e.kind===3||e.kind===5,x:e.x+(n-(count-1)/2)*3,y:e.y+radius*.65,vx:aimX+(n-(count-1)/2)*23,vy:64+Math.min(level,10)*3.5+(e.kind===2?17:0)});
          }
        }
        e.fire=spec.rate*Math.max(.58,1.15-level*.045)*rand(.85,1.18);
        if(elapsed-lastEnemySound>.10){beep(390,135,.095,.018,'triangle');lastEnemySound=elapsed;}
      }
    }
    for(let i=bullets.length-1;i>=0;i--){
      const b=bullets[i];b.age+=dt;if(b.converge&&b.age>=b.converge)b.vx=0;b.x+=b.vx*dt;b.y+=b.vy*dt;let hit=false;
      if(finalBoss){
        const q=finalBoss,removed=hitQRBoss(q,b.x-b.vx*dt,b.y-b.vy*dt,b.x,b.y);
        if(removed.length&&removed[0].shielded){
          // Escudo: faísca azul no ponto atingido, sem quebrar blocos nem soltar itens.
          hit=true;
          impact(q.x+(removed[0].x+.5)*q.cell,q.y+(removed[0].y+1)*q.cell,true,false);
          if(elapsed-lastBlueSound>.09){beep(1600,900,.04,.012,'triangle');lastBlueSound=elapsed;}
        }else if(removed.length){
          updateRoute();
          hit=true;
          const impact=removed[0],x=q.x+(impact.x+.5)*q.cell,y=q.y+(impact.y+.5)*q.cell;
          if(!q.remaining){
            q.returnX=player.x;q.returnY=player.y;q.returnBank=player.bank;
            hostile.length=bullets.length=0;
            for(let k=1;k<removed.length;k+=Math.ceil(removed.length/5)){
              const c=removed[k];
              blueExplosion(q.x+(c.x+.5)*q.cell,q.y+(c.y+.5)*q.cell,22);
            }
            blueExplosion(x,y,48);
            boom(true);
            return;
          }
          blueExplosion(x,y,impact.kind?12:8);
          const heartChance=lives===MAX_LIVES ? .006 : lives===1 ? .03 : .015;
          if(drops.length<3&&!drops.some(d=>d.type==='heart')&&Math.random()<heartChance){
            drops.push({type:'heart',x,y,age:0,phase:Math.random()*6.28});
          }
          // Uma arma só cai quando a nave está quase sem poder, no máximo a cada grande parte
          // do QR destruída; o escudo, só na última vida. A batalha continua sendo um desafio.
          q.loot=(q.loot||0)+removed.length;
          if(q.loot>=480&&drops.length<2){
            q.loot=0;
            const t=powers.length<2?weaponDrop():lives===1&&!shield&&!drops.some(d=>d.type==='shield')?'shield':null;
            if(t)drops.push({type:t,x,y,age:0,phase:Math.random()*6.28});
          }
          if(elapsed-lastBlueSound>.1){
            beep(235,100,.05,.013,'triangle');lastBlueSound=elapsed;
          }
        }
      }
      for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];
        if(Math.abs(b.y-e.y)>=e.spec.size*.42||e.swarm&&e.visible<.12)continue;
        if(Math.abs(b.x-e.x)<e.spec.size*.42){if(e.orbs?.some(v=>v>0)){let target=-1;for(let k=0;k<3;k++){const a=e.age*2+k*Math.PI*2/3;if(e.orbs[k]>0&&Math.hypot(b.x-e.x-Math.cos(a)*e.spec.size*.38,b.y-e.y-Math.sin(a)*e.spec.size*.38)<9){target=k;break;}}if(target<0)continue;e.orbs[target]-=b.damage;if(e.orbs[target]<=0)burst(e.x+Math.cos(e.age*2+target*Math.PI*2/3)*e.spec.size*.38,e.y+Math.sin(e.age*2+target*Math.PI*2/3)*e.spec.size*.38,'#b16aff',12);hit=true;break;}e.firstHit=e.hp===e.spec.hp;e.hp-=b.damage;e.hit=.12;hit=true;if(e.hp<=0)destroyEnemy(j,'shot');else beep(260,110,.045,.018,'triangle');break}}
      if(hit||b.y<0||b.x< -8||b.x>W+8)bullets.splice(i,1);
    }
    advanceHostile(dt,oldX,oldY);
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];d.age+=dt;d.y+=32*dt;d.x=clamp(d.x+Math.sin(d.age*3+d.phase)*9*dt,9,W-9);
      if(!mobile){
        // Em telas largas o item deriva em direção à nave, sem coleta automática.
        const reach=Math.min(42,W*.06)*dt;
        d.x+=clamp((player.x-d.x)*dt*.26,-reach,reach);
      }
      if(Math.abs(d.x-player.x)<19&&Math.abs(d.y-player.y)<21){drops.splice(i,1);collectDrop(d)}
      else if(d.y>H+14)drops.splice(i,1);
    }
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function enemy(e){
    const spec=e.spec,size=spec.size;
    ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
    if(e.angle)ctx.rotate(spinnerAngle(e));
    else if(e.bee)ctx.rotate(clamp(-e.vx/(e.speed||1),-1,1)*.5);
    // Dano: a silhueta pisca em branco nos primeiros quadros do impacto.
    const art=e.hit>.05?enemyFlash:enemyArt;
    if(e.orbital){ctx.drawImage(art[4],-size*.29,-size*.29,size*.58,size*.58);for(let k=0;k<3;k++)if(e.orbs[k]>0){const a=e.age*2+k*Math.PI*2/3,x=Math.cos(a)*size*.38,y=Math.sin(a)*size*.38;rect(x-5,y-3,10,6,'#006f43');rect(x-3,y-5,6,10,'#00a663');rect(x-2,y-2,4,4,'#bcffd6');}}else ctx.drawImage(art[e.kind],-size/2,-size/2,size,size);
    ctx.restore();
  }
  function drawPlayer(){
    ctx.save();ctx.translate(Math.round(player.x),Math.round(player.y));
    // Falso 3D: ao virar, a nave rola (estreita no eixo horizontal) e inclina um pouco;
    // ao subir, alonga levemente e o propulsor cresce; ao descer, encurta.
    const roll=clamp(player.bank/.22,-1,1),pitch=quiet?0:player.pitch;
    ctx.rotate(player.bank*.55);ctx.scale(1-Math.abs(roll)*.26,1+pitch*.05);
    const flame=quiet?5:Math.max(2,4+Math.floor(engineClock*15)%4*2+Math.round(pitch*3));
    for(const x of [-8,5]){
      rect(x,15,4,flame,masterTime>0?'#d58b20':'#008b55');rect(x+1,15,2,Math.max(2,flame-2),masterTime>0?'#ffe28a':'#57f0a4');
      rect(x+1,15,2,3,'#bcffd6');
    }
    ctx.drawImage(masterTime>0?goldSprite:sprite,-20,-16,40,32);
    ctx.restore();
  }
  function drawQRBoss(q){
    if(!q.remaining)return;
    const {x,y,cell,n,tiles,size}=q;
    const top=qrBossColor(q,0,quiet),bottom=qrBossColor(q,n-1,quiet);
    for(let i=0;i<n;i++){
      const tone=qrBossColor(q,i,quiet),left=i*n,right=left+n-1;
      const py=y+i*cell;
      drawBossRim(rect,q,i,top,bottom,tone);
      // A margem de quatro módulos e os três marcadores seguem intactos na entrada.
      for(let col=0;col<n;col++){
        const tile=tiles[left+col];
        if(tile)rect(x+col*cell,py,cell,cell,tile===2?QR_BOSS_DARK:tone);
      }
      if(i!==7&&i!==n-8)continue;
      for(const side of [-1,1]){
        if(!tiles[side<0?left:right])continue;
        const engine=side<0?x-11:x+size+3;
        drawBossJet(rect,engine,py-3,tone,engineClock,i*2+side,quiet);
      }
    }
    if(q.shield>0){
      ctx.save();ctx.strokeStyle='#82d9ff';ctx.lineWidth=2;
      ctx.strokeRect(x-9,y-8,size+18,size+16);ctx.restore();
    }
  }
  function draw(dt){
    advanceRoute(dt);
    engineClock+=dt;
    paintTrophy(dt);
    const covered=mobile&&state==='playing'&&player.y>hintY;
    if(covered!==hintCovered){hintCovered=covered;hint.style.opacity=covered?'0':'';}
    ctx.clearRect(0,0,W,H);
    ctx.save();ctx.globalAlpha=state==='intro'?clamp((introTime-.1)/.45,0,1):1;for(const s of stars){if(!quiet)s.y=(s.y+s.v*dt+1)%1;rect(s.x*W,s.y*H,s.size,s.size,s.size===2?'#86fbd0':'#32a979')}ctx.restore();
    for(const e of enemies)enemy(e);
    if(finalBoss&&finalBoss.age>=finalBoss.intro)drawQRBoss(finalBoss);
    drawExplosions(dt);
    for(const b of bullets){
      if(b.thick>1)rect(b.x-b.thick,b.y,b.thick*2+1,8,b.mode==='F'?'#9dffe1':'#57f0a4');
      if(b.mode==='M'){rect(b.x-2,b.y,4,12,'#ffc85a');rect(b.x-1,b.y,2,9,'#fff5c4');}
      else if(b.mode==='F'){rect(b.x-1,b.y,3,9,'#9dffe1');rect(b.x,b.y,1,5,'#e3fff3')}
      else if(b.mode==='R')rect(b.x-1,b.y,2,5,'#baff7b');
      else if(b.mode==='P')rect(b.x-1,b.y,2,7,'#7dffac');
      else rect(b.x-1,b.y,2,7,'#baff8e');
    }
    for(const d of drops){
      const im=dropArt[d.type],w=d.type==='heart'?16:20;
      const y=d.y+(quiet?0:Math.sin(d.age*5)*1.5);
      if(im&&im.width>0&&im.height>0){ctx.save();if(d.type==='master'&&!quiet)ctx.globalAlpha=.45+.55*(.5+.5*Math.sin(elapsed*12));ctx.drawImage(im,Math.round(d.x-w/2),Math.round(y-8),w,16);ctx.restore();}
    }
    for(const b of hostile){if(b.tank){rect(b.x-2,b.y-1,5,3,'#b16aff');rect(b.x-1,b.y-2,3,5,'#b16aff');rect(b.x,b.y,2,2,'#f0d5ff');}else{rect(b.x-1,b.y,3,5,'#ff626e');rect(b.x,b.y,1,3,'#ffd0c7');}}
    if(state==='ending'){
      const t=quiet?0:clamp((endingTime-.6)/2.2,0,1);
      ctx.save();
      ctx.globalAlpha=1-t*t;
      ctx.translate(0,-(player.y+28)*t*t);
      drawPlayer();
      ctx.restore();
    }
    if(state!=='over'&&state!=='ending'&&(masterTime>0||!(invul>0&&!quiet&&Math.floor(invul*8)%2))){
      if(shieldReserve){ctx.save();ctx.strokeStyle='#82d9ff';ctx.globalAlpha=.65;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(player.x,player.y,RESERVE_RADIUS,0,Math.PI*2);ctx.stroke();ctx.restore();}if(shieldFade>0){ctx.save();ctx.globalAlpha=shieldFade;ctx.fillStyle='rgba(65,173,255,.17)';ctx.beginPath();ctx.arc(player.x,player.y,SHIELD_RADIUS,0,Math.PI*2);ctx.fill();if(shield>0){ctx.strokeStyle='#82d9ff';ctx.lineWidth=1.8;ctx.lineCap='round';const half=Math.PI*shield/8;ctx.beginPath();ctx.arc(player.x,player.y,SHIELD_RADIUS,-Math.PI/2-half,-Math.PI/2+half);ctx.stroke();}ctx.restore();}if(masterFade>0){ctx.save();ctx.globalAlpha=masterFade;ctx.fillStyle='rgba(255,205,70,.17)';ctx.beginPath();ctx.arc(player.x,player.y,27,0,Math.PI*2);ctx.fill();if(masterTime>0){ctx.strokeStyle='#ffe28a';ctx.lineWidth=2;ctx.lineCap='round';const half=Math.PI*masterTime/8;ctx.beginPath();ctx.arc(player.x,player.y,27,-Math.PI/2-half,-Math.PI/2+half);ctx.stroke();}ctx.restore();}drawPlayer();
    }
    drawImpacts(dt);
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(state==='ending'){p.vy+=dt*24;ctx.save();ctx.globalAlpha=Math.min(1,p.life);rect(p.x,p.y,p.size,p.size,p.color);ctx.restore();}else rect(p.x,p.y,p.size,p.size,p.color)}
    if(finalBoss&&finalBoss.age<finalBoss.intro)drawQRBoss(finalBoss);
  }
  let lastFault='',faultCount=0;function loop(t){if(closed||closing)return;const dt=last?Math.max(0,Math.min(.04,(t-last)/1000)):0;last=t;try{if(!document.hidden&&!paused){tick(dt);draw(dt);faultCount=0;}}catch(error){const detail=String(error?.stack||error);if(detail!==lastFault){lastFault=detail;faultCount=0;console.error('Pixel Invasion frame',error);overlay.dataset.lastError=String(error?.message||error);try{sessionStorage.setItem('qr-arcade-last-error',detail)}catch{}}if(++faultCount>=1){drops.length=0;explosions.length=0;particles.length=0;bullets.length=0;hostile.length=0;enemies.length=0;pointer=null;dragId=null;dragOffset=null;keys.clear();faultCount=0;}}finally{if(!closing&&!closed)frame=requestAnimationFrame(loop)}}
  function aim(e){
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(!Number.isFinite(x+y))return;
    const offsetY=mobile&&state==='playing'?-clamp(84*H/r.height,28,45):(dragOffset?.y||0);
    pointer={x:clamp(x+(dragOffset?.x||0),15,W-15),y:clamp(y+offsetY,46,H-19)};
  }
  listen(canvas,'pointerdown',e=>{if(paused||state!=='playing'&&state!=='ready')return;e.preventDefault();if(dragId!==null&&dragId!==e.pointerId)return;if(state==='ready'){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(Math.abs(x-player.x)>20||Math.abs(y-player.y)>19)return;dragId=e.pointerId;dragOffset={x:player.x-x,y:player.y-y};secretArmed=true;shot=0;canvas.focus({preventScroll:true});canvas.setPointerCapture?.(e.pointerId);aim(e);return;}dragId=e.pointerId;dragOffset=null;canvas.setPointerCapture?.(e.pointerId);aim(e)});
  listen(canvas,'pointermove',e=>{if((state==='playing'||(state==='ready'&&secretArmed))&&pointer&&dragId===e.pointerId)aim(e)});
  const endDrag=e=>{if(e.pointerId===dragId){pointer=null;dragId=null;dragOffset=null;}};listen(canvas,'pointerup',endDrag);listen(canvas,'pointercancel',endDrag);listen(canvas,'lostpointercapture',endDrag);
  listen(window,'keydown',e=>{
    if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}
    // Só um novo disparo pode acertar o troféu, mesmo se Espaço ficou pressionado no chefão.
    if(state==='ready'&&won&&e.target===canvas&&e.code==='Space'&&!e.repeat){secretArmed=true;shot=0;}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)){
      if(state==='playing'||(state==='ready'&&secretArmed)){e.preventDefault();keys.add(e.code)}
    }
  },{capture:true});
  listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',()=>{keys.clear();pointer=null});
  listen(document,'visibilitychange',()=>{last=0;keys.clear();pointer=null;dragId=null;dragOffset=null;if(ac&&!closed){if(document.hidden)ac.suspend().catch(()=>{});else if(!paused)ac.resume().catch(()=>{})}});
  listen(dialog,'cancel',e=>{e.preventDefault();e.stopImmediatePropagation();close()},{capture:true});
  listen(dialog,'close',()=>close(true));listen(window,'resize',resize);
  listen(overlay,'click',e=>{
    const action=e.target.closest('[data-qa]')?.dataset.qa;
    if(action==='exit')close();
    if(action==='start'){
      if(won)endVictory();
      else reset();
    }
    if(action==='pause'&&!won){
      paused=!paused;overlay.querySelector('.qr-pause-label').hidden=!paused;
      const button=overlay.querySelector('.qr-arcade-pause');
      button.innerHTML=paused?playIcon:pauseIcon;
      button.setAttribute('aria-label',paused?'Continuar jogo':'Pausar');
      keys.clear();pointer=null;dragId=null;dragOffset=null;
      if(paused)ac?.suspend().catch(()=>{});else ac?.resume().catch(()=>{});
    }
    if(action==='mute'){
      muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.55,ac.currentTime,.06);
      const b=e.target.closest('button');b.innerHTML=speakerIcon(muted);
      b.setAttribute('aria-pressed',String(muted));b.setAttribute('aria-label',muted?'Ativar áudio':'Silenciar áudio');
    }
  });
  function close(immediate=false){
    if(closed)return;if(closing&&!immediate)return;closing=true;cancelAnimationFrame(frame);keys.clear();controller.abort();
    if(master&&ac){try{master.gain.setTargetAtTime(0,ac.currentTime,.09)}catch{}}
    if(!immediate&&!quiet&&state!=='ending')exitInterface(false);
    if(!immediate&&!quiet){
      overlay.style.pointerEvents='none';
      overlay.animate([{opacity:getComputedStyle(overlay).opacity},{opacity:0}],{duration:550,easing:'ease-in-out',fill:'forwards'});
    }
    const finish=()=>{if(closed)return;closed=true;try{overlay.hidePopover?.()}catch{}overlay.remove();dialog.classList.remove('qr-arcade-active');returnTheme();shell.inert=oldInert;shell.scrollTop=scroll;button.setAttribute('aria-pressed','false');try{musicSource?.stop()}catch{}ac?.close().catch(()=>{});if(objectURL)URL.revokeObjectURL(objectURL);active=null;if(dialog.open&&button.isConnected)(previousFocus?.isConnected?previousFocus:button).focus({preventScroll:true})};
    if(immediate||quiet)finish();else setTimeout(finish,560);
  }
  // Gancho de teste automatizado: existe só no servidor local, nunca no site publicado.
  if(location.hostname==='localhost')overlay.__qa={
    info:()=>({state,kills,score,lives,level,powers:powers.join(''),master:masterTime>0,boss:finalBoss?Math.round(finalBoss.remaining/finalBoss.total*100):null,enemies:enemies.length,hostile:hostile.length,drops:drops.map(d=>d.type).join(','),won}),
    set:o=>{if('kills' in o)kills=o.kills;if('lives' in o){lives=o.lives;updateHUD();}if(o.god)invul=1e9;if(o.master){masterTime=8;masterFade=1;afterglow=1.6;goldWave=2;goldDelay=.6;}if(o.boss!=null&&finalBoss){const q=finalBoss;let n=Math.round(q.total*(1-o.boss));for(let i=0;i<q.total&&n>0;i++)if(q.tiles[i]){q.tiles[i]=0;q.remaining--;n--;}}},
  };
  active={close};resize();player.x=W/2;player.y=H+45;state='intro';startButton.disabled=true;updateHUD();frame=requestAnimationFrame(loop);
}
