// Pixel sprites are generated once, not during the animation loop.
const P=['#031009','#061d14','#083824','#006f43','#00a663','#00d084','#57f0a4','#bcffd6'];
const shipRows=[
'................................................',
'......................1210......................',
'......................2420......................',
'....................1022200.....................',
'....................17222030....................',
'....................27111070....................',
'...................062000163....................',
'...................0603331250...................',
'..................02425523050...................',
'..................13126722041...................',
'.................0130465111210..................',
'.................0121555212110..................',
'.................0111554123110..................',
'..............0..11125551231110.00..............',
'.............22.000045552241000.041.............',
'............140.0111455522401111044.............',
'...........0410011111544233011100131............',
'...........0110011140000001311100110............',
'...........0107011230133210711102110............',
'..........0007601223712211072210170000..........',
'........0067766022237011114422211676750.........',
'.......027665110122260000072221112466640........',
'......05212111101211222222211051111221141.......',
'.....0425555511014011112111114511115555231......',
'....032140007110040127717721145001110017120.....',
'..0233114771711005011751451114400111771711060...',
'..0411113111711004011117441114511110001711151...',
'..0501117676601011011771221112001117666611154...',
'.055011111111110011117312211110011111111111551..',
'.055011111000110001111111111100001110001011541..',
'.051011554555501110411111113011104555555400141..',
'.011000111111011111471111025011110101111000011..',
'........111100133220670111631343100.............',
'............01122121571111502111100.............',
'............00000000001110010000010.............',
'.............001563101111000466300..............',
'..............0000000.011000000100..............',
'..............0145410.000..025520...............'
];
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export function playerSprite(){
  const c=make(48,38),g=c.getContext('2d');
  shipRows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.'){g.fillStyle=P[+v];g.fillRect(x,y,1,1)}}));
  return c;
}
// Miniatura da nave, desenhada na grade do botão para preservar a cabine e as asas.
const shipWing=`
  <path fill="var(--paint-scrim)" d="M14 1h-1v2h-1v3h-1v3h-1v3H9V9H7v4H5v1H3v2H2v2H0v5h6v-1h1v2h5v-2h2Z"/>
  <path fill="color-mix(in srgb, var(--paint-accent) 55%, var(--paint-scrim))" d="M14 2h-1v4h-1v3h-1v5H9v-3H8v3H5v2H3v2H2v2H1v2h3v-2h5v-1h1v2H8v2h3v-2h3Z"/>
  <path fill="var(--paint-accent)" d="M13 3h1v4h-1zM11 9h1v6h-1zM8 10h1v5H8zM7 14h2v2H5v-1h2zM3 16h2v2H3zM1 19h1v3H1zM4 20h4v1H4zM9 17h1v2H9zM12 18h2v3h-2z"/>
  <path fill="color-mix(in srgb, var(--paint-scrim) 84%, var(--paint-accent))" d="M12 8h2v6h-2zM10 15h1v3h-1zM4 17h4v3H4z"/>
  <path fill="var(--paint-accent2)" d="M12 6h1v3h-1zM13 9h1v4h-1zM5 16h3v1H5zM2 18h1v2H2zM8 21h3v1H8zM11 14h3v1h-3z"/>
  <path fill="var(--paint-light)" d="M13 2h1v3h-1zM8 10h1v2H8zM13 9h1v2h-1zM6 17h2v2H6zM4 18h1v1H4zM12 16h2v2h-2zM13 18h1v2h-1z"/>`;
export const shipIcon=`<svg viewBox="0 0 28 28" aria-hidden="true" shape-rendering="crispEdges">
  <g class="ship-jets">
    <path fill="var(--paint-glow)" d="M8 23h3v3h-1v2H9v-2H8zM17 23h3v3h-1v2h-1v-2h-1z"/>
    <path fill="var(--paint-light)" d="M9 23h1v3H9zM18 23h1v3h-1z"/>
  </g>
  ${shipWing}<g transform="translate(28 0) scale(-1 1)">${shipWing}</g>
</svg>`;
const heartRows=[
'..111...111..',
'.12221.12221.',
'1237721233321',
'1237333333321',
'1233333333321',
'.12333333321.',
'..123333321..',
'...1233321...',
'....12321....',
'.....121.....',
'......1......'
];
const heartColors=['transparent','#053e2a','#009a62','#00d084','#00d084','#00d084','#57f0a4','#baffd5'];
export function heartIcon(lost=false){
  let pixels='';
  heartRows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')pixels+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+(lost?(v==='1'?'#23463a':'#17382e'):heartColors[+v])+'"/>'}));
  return '<svg viewBox="0 0 13 11" shape-rendering="crispEdges" aria-hidden="true">'+pixels+'</svg>';
}
function controlIcon(body){
  return '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">'+body+'</svg>';
}
export const pauseIcon=controlIcon('<rect x="3" y="2" width="5" height="16"/><rect x="12" y="2" width="5" height="16"/>');
export const playIcon=controlIcon('<path d="M4 2h3v2h3v2h3v2h3v4h-3v2h-3v2H7v2H4z"/>');
const speaker='<path d="M0 7h4V5h2V3h2V2h2v16H8v-1H6v-2H4v-2H0z"/>';
const waves='<path d="M12 6h2v2h1v4h-1v2h-2v-2h1V8h-1zM15 3h2v2h2v2h1v6h-1v2h-2v2h-2v-2h2v-2h1V7h-1V5h-2z"/>';
const silence='<path d="M12 6h2v2h1v1h2V8h1V6h2v2h-2v1h-1v2h1v1h2v2h-2v-2h-1v-1h-2v1h-1v2h-2v-2h2v-1h1V9h-1V8h-2z"/>';
export function speakerIcon(muted=false){
  return controlIcon(speaker+(muted?silence:waves));
}
export const powerSpecs={
  P:{name:'LEQUE',duration:12,interval:.16,color:'#7dffac'},
  F:{name:'FOCO',duration:12,interval:.16,color:'#9dffe1'},
  R:{name:'RÁPIDO',duration:12,interval:.09,color:'#baff7b'}
};
const letterPixels={M:['1001','1111','1111','1001','1001'],E:['1111','1000','1110','1000','1111'],P:['1110','1001','1110','1000','1000'],F:['1111','1000','1110','1000','1000'],R:['1110','1001','1110','1010','1001']};
export function dropSprites(){
  const out={};
  const heart=make(16,16),hg=heart.getContext('2d');
  heartRows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.'){hg.fillStyle=heartColors[+v];hg.fillRect(x+1,y+2,1,1)}}));
  out.heart=heart;
  for(const [key,spec] of Object.entries({...powerSpecs,E:{color:'#80dfff'},M:{color:'#ffe28a'}})){
    const c=make(20,16),g=c.getContext('2d');
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    // Small stepped wings and a framed pixel-letter cartridge.
    r(1,5,5,3,'#06432e');r(2,6,4,2,spec.color);r(3,8,3,2,'#00a663');
    r(14,5,5,3,'#06432e');r(14,6,4,2,spec.color);r(14,8,3,2,'#00a663');
    r(5,1,10,14,'#031009');r(6,2,8,12,spec.color);r(7,3,6,10,'#075039');r(7,3,6,1,'#00d084');
    letterPixels[key].forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')r(8+x,5+y,1,1,spec.color)}));
    out[key]=c;
  }
  return out;
}
export const enemySpecs=[
  {name:'QR Drone',size:26,hp:1,points:10,speed:27,rate:2.1,spread:1},
  {name:'Bit Spinner',size:26,hp:2,points:20,speed:33,rate:2.6,spread:1},
  {name:'Scanner Fighter',size:28,hp:2,points:30,speed:38,rate:1.25,spread:2},
  {name:'Data Bomber',size:30,hp:3,points:40,speed:24,rate:2.3,spread:2},
  {name:'Glitch Eye',size:28,hp:3,points:50,speed:29,rate:1.55,spread:3},
  {name:'Core Guardian',size:60,hp:18,points:250,speed:16,rate:2.5,spread:3}
];
// Inimigos: os seis modelos originais (motivos de QR em baixa resolução), com acabamento:
// os mesmos pixels e silhuetas, mais volume (luz na borda de cima, sombra na de baixo),
// contorno escuro nas bordas internas e o miolo dos marcadores na cor de cada espécie.
const ACCENT=['#ffc23d','#b16aff','#5fe8ff','#b16aff','#ff4fa3','#ffc23d'];
function shade(hex,k){
  const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));
  return '#'+[n>>16,n>>8&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');
}
function finish(c){
  const w=c.width,h=c.height,g=c.getContext('2d'),img=g.getImageData(0,0,w,h),d=img.data;
  const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;
  const out=g.createImageData(w,h),o=out.data;o.set(d);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(!on(x,y)){
      // Contorno escuro só dentro do quadro do sprite, sem mudar o tamanho dele.
      if([[1,0],[-1,0],[0,1],[0,-1]].some(([ox,oy])=>on(x+ox,y+oy))){o[i]=2;o[i+1]=16;o[i+2]=9;o[i+3]=255;}
      continue;
    }
    const top=!on(x,y-1),bottom=!on(x,y+1),left=!on(x-1,y);
    const k=top?.32:left?.16:bottom?-.38:0;
    if(!k)continue;
    const hex=shade('#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''),k),n=parseInt(hex.slice(1),16);
    o[i]=n>>16;o[i+1]=n>>8&255;o[i+2]=n&255;
  }
  g.putImageData(out,0,0);
  return c;
}
// Low-resolution, two-tone QR motifs are drawn in reserved areas. Every
// silhouette has its own readable geometry; no decorative layer overlaps a finder.
export function enemySprites(){
  const widths=[13,13,14,16,14,19];
  return widths.map((w,k)=>{
    const c=make(w,w),g=c.getContext('2d');
    const r=(x,y,width,height,color)=>{g.fillStyle=P[color];g.fillRect(x,y,width,height)};
    const sym=(x,y,width,height,color)=>{r(x,y,width,height,color);r(w-x-width,y,width,height,color)};
    const finder=(x,y,size=5,ink=7)=>{
      r(x,y,size,size,ink);r(x+1,y+1,size-2,size-2,1);
      g.fillStyle=ACCENT[k];g.fillRect(x+2,y+2,size-4,size-4);
    };
    const bits=(points,ink=6)=>points.forEach(([x,y])=>r(x,y,1,1,ink));
    if(k===0){
      // Square QR drone, three classic corner targets and a data field.
      r(1,0,11,13,3);r(0,1,13,11,3);r(1,1,11,11,1);
      finder(1,1);finder(7,1);finder(1,7);r(5,0,3,1,7);r(4,12,5,1,4);r(6,12,1,1,7);
      bits([[7,7],[8,7],[10,7],[11,8],[7,9],[9,9],[10,9],[8,11],[10,11],[11,11]],5);
      r(0,4,1,5,5);r(12,4,1,5,5);
    }else if(k===1){
      // Pinwheel with isolated central finder and four offset pixel arms.
      r(4,1,5,11,3);r(1,4,11,5,3);r(3,3,7,7,1);
      r(5,0,3,3,6);r(10,5,3,3,6);r(5,10,3,3,6);r(0,5,3,3,6);
      r(8,2,3,2,4);r(9,8,2,3,4);r(2,9,3,2,4);r(2,2,2,3,4);
      finder(4,4,5);bits([[4,2],[10,4],[8,10],[2,8]],7);
    }else if(k===2){
      // Arrowhead fighter, mirrored QR wings, one bright lower engine.
      r(5,0,4,13,2);r(4,2,6,11,3);r(3,4,8,7,1);
      sym(0,3,3,8,3);sym(1,4,5,6,1);
      finder(1,4,5,6);finder(8,4,5,6);
      r(6,1,2,3,7);r(6,5,2,5,5);r(5,11,4,2,4);r(6,12,2,2,7);sym(0,1,2,3,4);sym(0,10,2,3,6);
    }else if(k===3){
      // Heavy spacecraft with swept wings and QR reactor.
      r(6,0,4,15,3);r(4,3,8,10,2);sym(2,5,3,7,3);sym(0,9,3,5,4);sym(1,11,2,4,6);r(5,4,6,8,1);finder(5,5,5,7);r(7,1,2,3,6);r(6,13,4,2,5);r(7,15,2,1,7);
    }else if(k===4){
      // Diamond-shaped Glitch Eye, a single extra-large scanning target.
      r(5,0,4,14,3);r(3,2,8,10,3);r(1,4,12,6,3);r(0,6,14,2,4);
      r(4,3,6,8,1);r(2,5,10,4,1);
      finder(4,4,7,7);g.fillStyle='#ffffff';g.fillRect(6,6,1,1); // reflexo na íris
      sym(0,2,2,2,5);sym(1,3,2,2,4);sym(0,10,2,2,5);sym(1,9,2,2,4);sym(0,6,2,2,6);
      bits([[6,1],[7,2],[2,5],[1,7],[11,6],[12,8],[6,12],[7,13]],5);
    }else{
      // Broad star cruiser, tapered nose, separate wing engines.
      r(8,0,3,18,4);r(6,2,7,14,3);r(4,5,11,10,2);sym(2,7,3,9,3);sym(0,11,3,6,4);sym(1,15,2,3,7);r(7,3,5,12,1);finder(7,4,5,7);finder(3,9,5,6);finder(11,9,5,6);r(8,15,3,3,5);r(9,18,1,1,7);
    }
    return finish(c);
  });
}// Silhueta branca de cada sprite: o inimigo pisca em branco por um instante ao levar dano.
export function flashSprites(list){
  return list.map(src=>{
    const c=make(src.width,src.height),g=c.getContext('2d');
    g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);
    return c;
  });
}

// Troféu em 3D renderizado em pixel art: um sólido de revolução com estrias, alças e uma estrela
// gravada. Cada quadro é uma volta parcial; o brilho fica fixo em relação à luz, as estrias,
// a estrela e as alças giram, e é isso que dá a sensação de volume.
export function trophyFrames(count=32,S=40){
  const gold=['#3b1d04','#6b3a0b','#9a5a14','#c98424','#e9aa36','#ffce57','#ffe58f','#fff7d6'];
  const L=[-.55,-.45,.7],Ln=Math.hypot(...L),light=L.map(v=>v/Ln);
  const cx=S/2;
  const R=y=>{ // raio da taça em cada linha (pixels)
    if(y<5||y>34)return 0;
    if(y<=6)return 12.2;                       // borda
    if(y<=20){const t=(y-6)/14;return 11.6*Math.sqrt(Math.max(0,1-t*t*t));} // bojo
    if(y<=22)return 3.2;                       // colarinho
    if(y<=27)return 2.1;                       // haste
    if(y<=29)return 5.2;                       // anel
    if(y<=31)return 7.4;                       // base
    return 9.2;                                // pedestal
  };
  const frames=[];
  for(let f=0;f<count;f++){
    const th=f/count*Math.PI*2;
    const c=make(S,S),g=c.getContext('2d'),zbuf=new Float32Array(S*S).fill(-1e9),col=new Array(S*S).fill(null);
    const put=(x,y,z,color)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=S||y>=S)return;const i=y*S+x;if(z>zbuf[i]){zbuf[i]=z;col[i]=color;}};
    for(let y=0;y<S;y++){
      const r=R(y);if(!r)continue;
      for(let x=0;x<S;x++){
        const dx=x+.5-cx;if(Math.abs(dx)>=r)continue;
        const z=Math.sqrt(r*r-dx*dx),n=[dx/r,y<=6?-.35:y>28?-.2:.1,z/r],nl=Math.hypot(...n);
        const d=Math.max(0,(n[0]*light[0]+n[1]*light[1]+n[2]*light[2])/nl);
        const spec=Math.pow(Math.max(0,1-Math.abs(dx/r+.42)*3.2),3);
        let s=.12+.68*d+.5*spec;
        const azimuth=Math.atan2(z,dx)-th;
        if(y>7&&y<20&&Math.cos(6*azimuth)>.86)s*=.62;          // estrias do bojo
        if(y>=30&&y<=31&&Math.cos(10*azimuth)>.7)s*=.75;        // frisos da base
        if(y===6||y===29||y===32)s*=.7;                        // vincos entre as peças
        put(x,y,z,gold[Math.max(0,Math.min(7,Math.round(s*7)))]);
      }
    }
    // Interior da boca (elipse escura vista de cima).
    for(let x=-11;x<=11;x++){const h=Math.sqrt(Math.max(0,1-(x/11.5)**2))*1.6;for(let y=-h;y<=h;y+=.5)put(cx+x-.5,5.5+y,20,y<0?gold[1]:gold[0]);}
    // Alças: dois laços que acompanham o giro, com profundidade.
    for(const side of [0,Math.PI]){
      const ph=th+side;
      for(let s=0;s<=1;s+=.02){
        const rr=11.2+5.2*Math.sin(Math.PI*s),yy=8.5+9*s,x=Math.cos(ph)*rr,z=Math.sin(ph)*rr;
        const bodyZ=Math.abs(x)<R(Math.round(yy))?Math.sqrt(R(Math.round(yy))**2-x*x):-1e9;
        if(z<0&&-z<bodyZ)continue;
        const shade=z>0?(s<.5?6:5):3;
        for(const [ox,oy] of [[0,0],[1,0],[0,1]])put(cx+x-.5+ox,yy+oy,z+.6,gold[shade]);
      }
    }
    // Estrela gravada na frente da taça.
    const sa=th+Math.PI/2,sz=Math.sin(sa);
    if(sz>.15){
      const sx=cx+Math.cos(sa)*10.6-.5,sy=12.5,k=sz;
      for(const [ox,oy] of [[0,-2],[-1,-1],[0,-1],[1,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[1,1],[-2,2],[2,2]])
        put(sx+ox*k,sy+oy,30,oy<0?'#fff7d6':'#ffffff');
    }
    // Contorno escuro, como nos demais sprites.
    const out=col.slice();
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      if(col[y*S+x])continue;
      if([[1,0],[-1,0],[0,1],[0,-1]].some(([ox,oy])=>{const X=x+ox,Y=y+oy;return X>=0&&Y>=0&&X<S&&Y<S&&col[Y*S+X];}))out[y*S+x]='#1b0d02';
    }
    out.forEach((v,i)=>{if(v){g.fillStyle=v;g.fillRect(i%S,Math.floor(i/S),1,1);}});
    frames.push(c);
  }
  return frames;
}
