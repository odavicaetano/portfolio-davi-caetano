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
export const QR_BOSS_DARK='#071d14',QR_BOSS_LIGHT='#ffffff';
export function createQRBoss(w,h){
  const n=QR_ROWS.length+2*BORDER,tiles=new Uint8Array(n*n).fill(1);
  QR_ROWS.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')tiles[(y+BORDER)*n+x+BORDER]=2}));
  const q={n,tiles,remaining:tiles.length,total:tiles.length,age:0,intro:1.8,shield:2,lastImpact:-10,phase:0,hit:0,fire:1.4,spark:null};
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
  q.age+=dt;if(q.age-q.lastImpact<.35)q.shield=Math.max(0,q.shield-dt);q.hit=Math.max(0,q.hit-dt);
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
  if(q.shield>0){q.lastImpact=q.age;q.hit=.12;q.spark={x:cx,y:cy};return [{x:cx,y:cy,kind:0}];}
  const removed=[];
  function breakTile(x,y){
    if(x<0||x>=q.n||y<0||y>=q.n)return;
    const i=y*q.n+x,kind=q.tiles[i];
    if(!kind)return;
    q.tiles[i]=0;q.remaining--;removed.push({x,y,kind});
  }
  // Every white and dark module is independent. A small local shockwave
  // clears nearby modules, so the larger authentic matrix stays playable.
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
    if(Math.abs(dx)+Math.abs(dy)<=2)breakTile(cx+dx,cy+dy);
  // A few unconnected fragments crumble together rather than prolonging
  // the battle while the player chases isolated one-pixel targets.
  if(q.remaining<=12)for(let y=0;y<q.n;y++)for(let x=0;x<q.n;x++)breakTile(x,y);
  q.hit=.15;q.spark={x:cx,y:cy};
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
