// QR Studio: Pixel Invasion. Independent, temporary arcade layer.
let active=null;
let themeTimer=0,resetControl=null;
const root=()=>document.documentElement;
const paintKeys=['bg','bg2','surface','surface2','surface3','border','text','text2','muted','accent','accent2','hover','glow','ok','warn','light','fade1','fade2','index','canvas','filter','line','video','scrim','modal','grad1','grad2','grad3','grad4','onfill'].map(k=>'--paint-'+k);
const speakerIcon=muted=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(muted?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9a4 4 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11"/>')+'</svg>';
function removeReset(){
  resetControl?.remove();resetControl=null;
}
function activateTheme(){
  clearTimeout(themeTimer);removeReset();
  root().classList.remove('qr-arcade-return','qr-arcade-reset');
  root().classList.add('qr-arcade-theme');
}
function returnTheme(dialog,manual=false){
  clearTimeout(themeTimer);
  const el=root(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=quiet?0:manual?750:5000;
  if(manual && el.classList.contains('qr-arcade-return')){
    // Começa da cor realmente visível, mesmo se o retorno automático já começou.
    const computed=getComputedStyle(el),values=paintKeys.map(k=>computed.getPropertyValue(k));
    el.classList.add('qr-arcade-freeze');
    paintKeys.forEach((k,i)=>el.style.setProperty(k,values[i]));
    void el.offsetWidth;
    el.classList.remove('qr-arcade-theme','qr-arcade-return','qr-arcade-freeze');
    el.classList.add('qr-arcade-reset');
    void el.offsetWidth;
    paintKeys.forEach(k=>el.style.removeProperty(k));
  }else{
    el.classList.add(manual?'qr-arcade-reset':'qr-arcade-return');
    void el.offsetWidth;
    el.classList.remove('qr-arcade-theme');
  }
  removeReset();
  if(!manual&&!quiet&&dialog?.open){
    const toolbar=dialog.querySelector('.case-toolbar');
    if(toolbar){
      const control=document.createElement('button');
      control.type='button';control.className='icon-btn qr-theme-reset';
      control.title='Restaurar tema original';control.setAttribute('aria-label',control.title);
      control.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v9M6 6a8 8 0 1 0 12 0"/></svg>';
      toolbar.insertBefore(control,toolbar.querySelector('.case-close')||null);
      control.addEventListener('click',()=>returnTheme(dialog,true),{once:true});
      resetControl=control;
    }
  }
  themeTimer=setTimeout(()=>{el.classList.remove('qr-arcade-return','qr-arcade-reset');removeReset()},duration+80);
}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const asset=name=>new URL('../../assets/'+name,import.meta.url);
let musicBlob,shipImage;
function musicURL(){
  return musicBlob ||= Promise.all(Array.from({length:19},(_,i)=>fetch(asset('audio/qr-arcade/part-'+String(i).padStart(2,'0')+'.txt')).then(r=>{if(!r.ok)throw Error('audio');return r.text()}))).then(parts=>{
    const bytes=Uint8Array.from(atob(parts.join('').replace(/\s/g,'')),c=>c.charCodeAt(0));
    return new Blob([bytes],{type:'audio/mpeg'});
  }).catch(()=>{musicBlob=null;return null});
}
function loadShip(){
  return shipImage ||= fetch(asset('qr-arcade-ship.txt')).then(r=>{if(!r.ok)throw Error('sprite');return r.text()}).then(b=>new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='data:image/webp;base64,'+b.trim();
  })).catch(()=>null);
}
export function stopQRArcade(){active?.close(true)}
export function startQRArcade(button){
  if(active){active.close();return}
  const dialog=button.closest('dialog'),shell=dialog?.querySelector('.case-shell');
  if(!dialog?.open||!shell)return;
  const scroll=shell.scrollTop, previousFocus=document.activeElement;
  const mobile=matchMedia('(pointer:coarse)').matches, quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const controller=new AbortController(), signal=controller.signal;
  const listen=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal});
  const overlay=document.createElement('section');
  overlay.className='qr-arcade';overlay.setAttribute('aria-label','QR Studio: Pixel Invasion');overlay.setAttribute('role','region');
  overlay.innerHTML='<div class="qr-arcade-hud"><span class="qr-arcade-score">PONTOS <b>0000</b></span><span class="qr-arcade-kills">ALVOS <b>0</b></span><span class="qr-arcade-lives" aria-label="3 vidas">♥ ♥ ♥</span></div><button class="qr-arcade-control qr-arcade-sound" type="button" data-qa="mute" aria-label="Silenciar áudio" aria-pressed="false" title="Som"></button><button class="qr-arcade-control qr-arcade-close" type="button" data-qa="exit" aria-label="Sair do jogo" title="Voltar ao case">×</button><canvas aria-label="Área do jogo" tabindex="0"></canvas><div class="qr-arcade-message" role="status"><small>QR STUDIO / SECRET ARCADE</small><strong>PIXEL INVASION</strong><p></p><button type="button" data-qa="start">JOGAR</button></div><div class="qr-arcade-hint"></div>';
  overlay.querySelector('[data-qa="mute"]').innerHTML=speakerIcon(false);
  const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const message=overlay.querySelector('.qr-arcade-message'),title=message.querySelector('strong'),desc=message.querySelector('p'),startButton=message.querySelector('button'),hud=overlay.querySelector('.qr-arcade-hud'),scoreEl=overlay.querySelector('.qr-arcade-score b'),killsEl=overlay.querySelector('.qr-arcade-kills b'),livesEl=overlay.querySelector('.qr-arcade-lives'),hint=overlay.querySelector('.qr-arcade-hint');
  desc.textContent=mobile?'Arraste a nave para desviar. Disparo automático.':'Setas ou WASD para mover. Espaço para atirar. Esc para sair.';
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
  let ac=null,master=null,noise=null,track=null,objectURL=null,muted=false,closed=false,closing=false;
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);ac.resume().catch(()=>{});
    noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.35),ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch{}
  function beep(from,to,duration=.12,volume=.065,type='square',delay=0){
    if(!ac||closed||muted||ac.state!=='running')return;
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(Math.max(35,to),t+duration);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);
  }
  function boom(big=false){
    if(!ac||closed||muted||ac.state!=='running'||!noise)return;
    const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(big?1700:2600,t);f.frequency.exponentialRampToValueAtTime(90,t+.18);g.gain.setValueAtTime(big?.16:.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.22);
  }
  function milestone(){[523,659,784,1047].forEach((f,i)=>beep(f,f,.13,.10,'triangle',i*.075))}
  let musicGain=null,musicSource=null;
  musicURL().then(async blob=>{
    if(!blob||closing||closed||!ac)return;
    try{
      const buffer=await ac.decodeAudioData(await blob.arrayBuffer());
      if(closing||closed)return;
      musicSource=ac.createBufferSource();musicSource.buffer=buffer;musicSource.loop=true;
      musicGain=ac.createGain();musicGain.gain.value=0;musicSource.connect(musicGain);musicGain.connect(master);musicSource.start();
      musicGain.gain.setTargetAtTime(.30,ac.currentTime,.6);
    }catch{}
  });
  let W=240,H=360,sprite=null,frame=0,last=0,state='ready',elapsed=0,spawn=0,shot=0,enemyShot=0,score=0,kills=0,lives=3,invul=0,level=1,overAt=0;
  let player={x:120,y:300,vx:0},keys=new Set(),pointer=null;
  const enemies=[],bullets=[],hostile=[],particles=[],stars=Array.from({length:mobile?32:58},()=>({x:Math.random(),y:Math.random(),v:rand(.035,.16),size:Math.random()<.15?2:1}));
  // Pre-render the eight supplied states in a compact atlas; no full-size sprite is drawn per frame.
  loadShip().then(im=>{
    if(!im||closed)return;
    const atlas=document.createElement('canvas');atlas.width=48*8;atlas.height=56;const g=atlas.getContext('2d');g.imageSmoothingEnabled=false;
    const crops=[[0,265,310,295],[315,265,310,350],[630,265,310,370],[940,275,314,310],[0,710,310,315],[315,660,310,385],[630,730,310,300],[940,690,314,380]];
    crops.forEach(([x,y,w,h],i)=>{const scale=Math.min(44/w,54/h),dw=Math.round(w*scale),dh=Math.round(h*scale);g.drawImage(im,x,y,w,h,i*48+Math.round((48-dw)/2),Math.round((56-dh)/2),dw,dh)});
    sprite=atlas;
  });
  function resize(){
    const r=overlay.getBoundingClientRect(),oldW=W,oldH=H;
    W=mobile?220:Math.min(480,Math.max(260,Math.round(r.width/2.1)));
    H=Math.max(200,Math.round(W*r.height/Math.max(1,r.width)));
    if(H>520){W=Math.max(120,Math.round(W*520/H));H=520}
    canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
    player.x=clamp(player.x/oldW*W,16,W-16);player.y=clamp(player.y/oldH*H,45,H-18);
    enemies.length=bullets.length=hostile.length=particles.length=0;
  }
  function updateHUD(){
    scoreEl.textContent=String(score).padStart(4,'0');killsEl.textContent=kills;livesEl.textContent='♥ '.repeat(lives).trim()||'—';livesEl.setAttribute('aria-label',lives+' vidas');
  }
  function reset(){
    score=kills=elapsed=spawn=shot=enemyShot=0;lives=3;level=1;invul=1;player.x=W/2;player.y=H-30;player.vx=0;
    enemies.length=bullets.length=hostile.length=particles.length=0;keys.clear();pointer=null;state='playing';message.hidden=true;updateHUD();canvas.focus({preventScroll:true});
    beep(330,660,.22,.09,'triangle');
  }
  function burst(x,y,color,n=10){
    for(let i=0;i<n&&particles.length<(mobile?85:150);i++)particles.push({x,y,vx:rand(-65,65),vy:rand(-65,65),life:rand(.22,.55),color,size:Math.random()<.5?1:2});
  }
  function addScore(value){
    const old=score;score+=value;kills++;updateHUD();if(Math.floor(score/100)>Math.floor(old/100)){milestone();hud.classList.remove('qr-achieve');void hud.offsetWidth;hud.classList.add('qr-achieve')}
  }
  function lose(){
    if(invul>0||state!=='playing')return;
    lives--;invul=1.5;updateHUD();boom(true);burst(player.x,player.y,'#d9ffbd',quiet?5:22);
    if(lives<=0){state='over';overAt=0;title.textContent='GAME OVER';desc.textContent='Pontuação final: '+score+' · '+kills+' alvos';startButton.textContent='JOGAR NOVAMENTE';message.hidden=false;beep(330,85,.6,.1,'triangle')}
  }
  function fire(){
    if(bullets.length>28)return;
    bullets.push({x:player.x,y:player.y-14});beep(880,260,.085,.035,'square');
  }
  function tick(dt){
    if(state==='over'){overAt+=dt;if(overAt>5)close();return}
    if(state!=='playing')return;
    elapsed+=dt;level=1+Math.floor(score/100);invul=Math.max(0,invul-dt);
    const dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
    const dy=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
    const oldX=player.x;
    if(pointer){const a=1-Math.exp(-dt*16);player.x+=(pointer.x-player.x)*a;player.y+=(pointer.y-player.y)*a}
    else{player.x+=dx*105*dt;player.y+=dy*105*dt}
    player.x=clamp(player.x,15,W-15);player.y=clamp(player.y,46,H-19);player.vx=(player.x-oldX)/Math.max(.001,dt);
    shot-=dt;if((mobile||pointer||keys.has('Space'))&&shot<=0){fire();shot=.16}
    spawn-=dt;if(spawn<=0&&enemies.length<(mobile?12:22)){
      const special=Math.random()<.10,hard=!special&&Math.random()<.22;
      enemies.push({x:rand(18,W-18),y:24,base:rand(0,6.28),age:0,kind:special?2:hard?1:0,hp:special?3:hard?2:1,v:rand(15,27)+Math.min(level,12)*2});
      spawn=Math.max(.36,1.02-level*.055);
    }
    enemyShot-=dt;if(enemyShot<=0&&enemies.length&&hostile.length<18){
      const e=enemies[Math.floor(Math.random()*enemies.length)];hostile.push({x:e.x,y:e.y+9,vx:clamp((player.x-e.x)*.18,-32,32)});enemyShot=Math.max(.5,1.75-level*.065);beep(235,110,.08,.018,'triangle');
    }
    for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];e.age+=dt;e.y+=e.v*dt;e.x=clamp(e.x+Math.sin(e.age*2+e.base)*22*dt,10,W-10);if(e.y>H+15){enemies.splice(i,1);continue}if(Math.abs(e.x-player.x)<14&&Math.abs(e.y-player.y)<15){enemies.splice(i,1);lose()}}
    for(let i=bullets.length-1;i>=0;i--){
      const b=bullets[i];b.y-=195*dt;let hit=false;
      for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(Math.abs(b.x-e.x)<10&&Math.abs(b.y-e.y)<10){e.hp--;hit=true;if(e.hp<=0){enemies.splice(j,1);burst(e.x,e.y,'#8effa2',quiet?4:12);boom();addScore(e.kind===2?50:e.kind===1?20:10)}else beep(180,90,.06,.03);break}}
      if(hit||b.y<0)bullets.splice(i,1);
    }
    for(let i=hostile.length-1;i>=0;i--){const b=hostile[i];b.y+=68*dt;b.x+=b.vx*dt;if(Math.abs(b.x-player.x)<10&&Math.abs(b.y-player.y)<12){hostile.splice(i,1);lose()}else if(b.y>H+5)hostile.splice(i,1)}
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function enemy(e){
    const x=Math.round(e.x)-9,y=Math.round(e.y)-9,col=e.kind===2?'#e0ff92':e.kind===1?'#39b979':'#75f698';
    if(e.kind===0||e.kind===2){rect(x,y,18,18,col);rect(x+2,y+2,14,14,'#07120d');for(const [dx,dy] of [[3,3],[10,3],[3,10]]){rect(x+dx,y+dy,5,5,col);rect(x+dx+1,y+dy+1,3,3,'#07120d');rect(x+dx+2,y+dy+2,1,1,col)}rect(x+11,y+11,3,3,col);rect(x+14,y+14,2,2,col)}
    else{rect(x+3,y,12,4,col);rect(x,y+4,18,9,col);rect(x+3,y+13,4,4,col);rect(x+11,y+13,4,4,col);rect(x+4,y+5,3,3,'#06150d');rect(x+11,y+5,3,3,'#06150d')}
  }
  function draw(dt){
    ctx.clearRect(0,0,W,H);
    for(const s of stars){if(!quiet)s.y=(s.y+s.v*dt)%1;rect(s.x*W,s.y*H,s.size,s.size,s.size===2?'#86fbd0':'#32a979')}
    for(const e of enemies)enemy(e);
    for(const b of bullets)rect(b.x-1,b.y,2,7,'#baff8e');
    for(const b of hostile)rect(b.x-1,b.y,3,5,'#efba63');
    if(state!=='over'&&!(invul>0&&!quiet&&Math.floor(invul*8)%2)){
      const idx=player.vx<-25?3:player.vx>25?4:Math.floor(elapsed*9)%3;
      if(sprite)ctx.drawImage(sprite,idx*48,0,48,56,Math.round(player.x-20),Math.round(player.y-23),40,46);
      else{rect(player.x-3,player.y-13,6,24,'#91f6a1');rect(player.x-13,player.y-3,26,12,'#50d57a');rect(player.x-3,player.y-7,6,8,'#d9ffca');rect(player.x-8,player.y+9,4,7,'#79ff92');rect(player.x+4,player.y+9,4,7,'#79ff92')}
    }
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;rect(p.x,p.y,p.size,p.size,p.color)}
  }
  function loop(t){if(closed||closing)return;const dt=last?Math.min(.04,(t-last)/1000):0;last=t;if(!document.hidden){tick(dt);draw(dt)}if(!closing)frame=requestAnimationFrame(loop)}
  function aim(e){const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height-(mobile?15:0)}}
  listen(canvas,'pointerdown',e=>{if(state!=='playing')return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);aim(e)});
  listen(canvas,'pointermove',e=>{if(state==='playing'&&pointer)aim(e)});
  listen(canvas,'pointerup',()=>{pointer=null});listen(canvas,'pointercancel',()=>{pointer=null});
  listen(window,'keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)){if(state==='playing'){e.preventDefault();keys.add(e.code)}}},{capture:true});
  listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',()=>{keys.clear();pointer=null});
  listen(document,'visibilitychange',()=>{last=0;keys.clear();pointer=null;if(ac&&!closed){if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}});
  listen(dialog,'cancel',e=>{e.preventDefault();e.stopImmediatePropagation();close()},{capture:true});
  listen(dialog,'close',()=>close(true));listen(window,'resize',resize);
  listen(overlay,'click',e=>{const action=e.target.closest('[data-qa]')?.dataset.qa;if(action==='exit')close();if(action==='start')reset();if(action==='mute'){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.55,ac.currentTime,.06);const b=e.target.closest('button');b.innerHTML=speakerIcon(muted);b.setAttribute('aria-pressed',String(muted));b.setAttribute('aria-label',muted?'Ativar áudio':'Silenciar áudio')}});
  function close(immediate=false){
    if(closed)return;if(closing&&!immediate)return;closing=true;cancelAnimationFrame(frame);keys.clear();controller.abort();
    if(master&&ac){try{master.gain.setTargetAtTime(0,ac.currentTime,.09)}catch{}}
    overlay.classList.add('qr-arcade-out');
    const finish=()=>{if(closed)return;closed=true;try{overlay.hidePopover?.()}catch{}overlay.remove();dialog.classList.remove('qr-arcade-active');returnTheme(dialog);shell.inert=oldInert;shell.scrollTop=scroll;button.setAttribute('aria-pressed','false');try{musicSource?.stop()}catch{}ac?.close().catch(()=>{});if(objectURL)URL.revokeObjectURL(objectURL);active=null;if(dialog.open&&button.isConnected)(previousFocus?.isConnected?previousFocus:button).focus({preventScroll:true})};
    if(immediate||quiet)finish();else setTimeout(finish,450);
  }
  active={close};resize();updateHUD();startButton.focus({preventScroll:true});frame=requestAnimationFrame(loop);
}
