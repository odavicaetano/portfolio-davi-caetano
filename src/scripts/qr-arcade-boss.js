// QR Studio secret: a genuine version-4, level-M QR code for
// https://www.linkedin.com/in/davicaetanosilva/
// Matrix generated with libqrencode; the four-module quiet zone is physical armor.
const QR_ROWS = [
  "111111101000011001100010001111111",
  "100000101010011000111110101000001",
  "101110101101011100001100001011101",
  "101110100101101010111011101011101",
  "101110101010100111000000101011101",
  "100000100110100110110011001000001",
  "111111101010101010101010101111111",
  "000000000001110110000010100000000",
  "100111111011001011000000110010111",
  "000010011111010101111111000011100",
  "111100100000010110001011110011111",
  "110101010010110100111110011100111",
  "110001110100010001000100101100011",
  "010010001010101001111101000100100",
  "100001110001100101011000101101100",
  "011100011000101010001011010101101",
  "000110111100010100001011111111000",
  "011101010110001111111010111010101",
  "110000111101010111110111011101101",
  "111000011010001110011011000011101",
  "110001101010101010100110000101011",
  "110110001011110001000101000111100",
  "101000110000010001011001111000111",
  "101111010010000101011001011010110",
  "110111100110000010101000111110000",
  "000000001111111111100101100010110",
  "111111101111000101010001101010100",
  "100000101101000011100111100011100",
  "101110101011010011000111111110011",
  "101110101111011010100010010100101",
  "101110100011010100010100100111111",
  "100000100100111000011010010111111",
  "111111101011011111010001100110000"
];
const BORDER=4;
export const QR_BOSS_DARK='#060b10',QR_BOSS_LIGHT='#ffffff';
// Só os módulos claros mudam de cor. Os tons intermediários também mantêm
// contraste com os módulos escuros e são calculados uma vez, fora do desenho.
const hues=[[60,255,136],[73,240,255],[184,159,255],[255,139,206],[255,205,91],[182,255,84]];
function ramp(from,to){
  return Array.from({length:32},(_,i)=>{
    const t=i/31, mix=t*t*(3-2*t);
    const rgb=from.map((v,k)=>Math.round(v+(to[k]-v)*mix));
    return 'rgb('+rgb.join(',')+')';
  });
}
const opening=ramp([255,255,255],hues[0]);
const spectrum=hues.flatMap((color,i)=>ramp(color,hues[(i+1)%hues.length]));
export function qrBossColor(q,row,quiet=false){
  const time=q.age-q.intro-.55;
  if(time<=0)return QR_BOSS_LIGHT;
  if(quiet)return opening[31];
  // A cor atravessa as fileiras mesmo antes do primeiro tiro.
  const step=Math.floor(time*28+q.phase*8-row*18/(q.n-1));
  if(step<0)return QR_BOSS_LIGHT;
  if(step<48)return opening[Math.min(31,step)];
  return spectrum[(step-48)%spectrum.length];
}
export function createQRBoss(w,h){
  const n=QR_ROWS.length+2*BORDER,tiles=new Uint8Array(n*n).fill(1);
  QR_ROWS.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')tiles[(y+BORDER)*n+x+BORDER]=2}));
  const q={n,tiles,remaining:tiles.length,total:tiles.length,age:0,intro:1.8,shield:2,lastImpact:-10,phase:0,fire:1.4,nextBurst:0,collapse:0};
  layoutQRBoss(q,w,h);
  return q;
}
export function layoutQRBoss(q,w,h){
  q.cell=Math.max(1,Math.floor(Math.min(w*.80,h*.51,h-100)/q.n));
  q.size=q.n*q.cell;
  const top=Math.min(48,Math.max(24,Math.floor((h-q.size)*.4)));
  const room=Math.max(0,w-q.size-24),damage=1-q.remaining/q.total;
  q.x=Math.round((w-q.size)/2+(q.age<q.intro?0:Math.sin(q.phase)*room/2));
  q.y=Math.round(top+(q.age<q.intro?-(top+q.size+12)*(1-q.age/q.intro)**2:0)+(q.age<q.intro?0:Math.sin(q.phase*1.3)*Math.min(6+damage*12,Math.max(0,h-q.size-top-50))));
}
export function advanceQRBoss(q,dt,w,h){
  q.age+=dt;if(q.age-q.lastImpact<.35)q.shield=Math.max(0,q.shield-dt);
  if(q.age>=q.intro&&q.shield<=0){
    const damage=1-q.remaining/q.total;
    q.phase+=dt*(.65+damage*1.05);
    q.fire-=dt;
  }
  layoutQRBoss(q,w,h);
}
export function hitQRBoss(q,x0,y0,x1,y1){
  if(q.age<q.intro||!q.remaining)return [];
  const steps=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(q.cell*.45)));
  let cx=-1,cy=-1;
  for(let i=0;i<=steps;i++){
    const x=Math.floor((x0+(x1-x0)*i/steps-q.x)/q.cell);
    const y=Math.floor((y0+(y1-y0)*i/steps-q.y)/q.cell);
    if(x>=0&&x<q.n&&y>=0&&y<q.n&&q.tiles[y*q.n+x]){cx=x;cy=y;break;}
  }
  if(cx<0)return [];
  // Escudo ativo: o tiro é absorvido. O retorno marca o ponto, sem quebrar nem render prêmios.
  if(q.shield>0){q.lastImpact=q.age;return [{x:cx,y:cy,kind:0,shielded:true}];}
  const removed=[];
  function breakTile(x,y){
    if(x<0||x>=q.n||y<0||y>=q.n)return;
    const i=y*q.n+x,kind=q.tiles[i];
    if(!kind)return;
    q.tiles[i]=0;q.remaining--;removed.push({x,y,kind});
  }
  // O primeiro fragmento marca o ponto de impacto para os efeitos e corações.
  breakTile(cx,cy);
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
    if(Math.abs(dx)+Math.abs(dy)<=2)breakTile(cx+dx,cy+dy);
  // A few unconnected fragments crumble together rather than prolonging
  // the battle while the player chases isolated one-pixel targets.
  if(q.remaining<=12)for(let y=0;y<q.n;y++)for(let x=0;x<q.n;x++)breakTile(x,y);
  return removed;
}
export function qrBossPorts(q){
  const ports=[];
  for(let lane=0;lane<5;lane++){
    const left=Math.floor(lane*q.n/5),right=Math.floor((lane+1)*q.n/5);
    let chosen=null;
    for(let y=q.n-1;y>=0&&!chosen;y--){
      for(let x=left;x<right;x++)if(q.tiles[y*q.n+x]){
        if(!chosen||Math.abs(x-(left+right-1)/2)<Math.abs(chosen.x-(left+right-1)/2))chosen={x,y};
      }
    }
    if(chosen)ports.push({x:q.x+(chosen.x+.5)*q.cell,y:q.y+(chosen.y+1)*q.cell,vx:(lane-2)*15});
  }
  return ports;
}

// Acabamento nas faixas de 3 e 4 pixels externas à matriz. Cada seção
// desaparece junto com o módulo que a sustenta.
const steel='#25405b',edgeDark='#061322',rimLight='#b5e6ff';
export function drawBossRim(rect,q,i,top,bottom,tone){
  const {n,cell,x,y,size,tiles}=q,px=x+i*cell,py=y+i*cell,left=i*n;
  const seam=i%4===0,vent=i%4===2;
  if(tiles[i]){
    rect(px,y-3,cell,3,edgeDark);rect(px,y-2,cell,1,top);
    rect(px,y-1,cell,1,vent?edgeDark:steel);
    if(!seam&&!vent)rect(px,y-3,cell,1,steel);
    if(seam)rect(px,y-3,1,3,rimLight);
  }
  if(tiles[(n-1)*n+i]){
    rect(px,y+size,cell,3,edgeDark);rect(px,y+size+1,cell,1,bottom);
    if(!vent)rect(px,y+size+2,cell,1,steel);
    if(seam)rect(px,y+size,1,2,rimLight);
  }
  for(let side=-1;side<=1;side+=2){
    if(!tiles[left+(side<0?0:n-1)])continue;
    const sx=side<0?x-4:x+size;
    rect(sx,py,4,cell,edgeDark);rect(sx+1,py,2,cell,steel);
    rect(sx+(side<0?1:2),py,1,cell,tone);
    if(seam)rect(sx,py,4,1,rimLight);
    if(vent)rect(sx+1,py,2,1,edgeDark);
  }
}
const thrust=[5,7,6,8,9,7,8,6];
export function drawBossJet(rect,x,y,tone,time,phase,quiet){
  // Carcaça 8 x 12. A luz da turbina acompanha a cor da linha do QR.
  rect(x+1,y,6,12,edgeDark);rect(x,y+2,8,7,edgeDark);
  rect(x+2,y+1,4,1,rimLight);rect(x+1,y+2,6,6,steel);
  rect(x+1,y+2,1,5,rimLight);rect(x+6,y+3,1,5,'#102b46');
  rect(x+2,y+3,4,4,edgeDark);rect(x+3,y+3,2,3,tone);rect(x+3,y+3,1,1,'#fff');
  rect(x+1,y+8,6,1,tone);rect(x+2,y+9,4,1,steel);
  rect(x,y+10,8,2,edgeDark);rect(x+1,y+10,6,1,rimLight);
  const frame=quiet?0:Math.floor(time*18)+phase;
  const length=quiet?6:thrust[frame%8];
  rect(x+1,y+12,6,3,'#1658e6');rect(x+2,y+12,4,length-1,'#208cff');
  rect(x+3,y+13,2,length,'#5eeaff');rect(x+2,y+12,4,2,'#bffaff');
  rect(x+3,y+12,2,length-3,'#fff');
  if(!quiet)for(let p=0;p<3;p++){
    const age=(frame+p*3)%9;
    rect(x+1+(p*3+age%2)%6,y+16+age,1,age<4?2:1,age<5?'#99faff':'#2874df');
  }
}
