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
// Inimigos: fragmentos de QR Code. Cada espécie é um pedaço "rasgado" de um código, com módulos
// claros e escuros, marcadores de canto (os quadrados grandes do QR) e, nos maiores, padrões de
// sincronismo e de alinhamento. A cor própria de cada espécie aparece só no miolo dos marcadores.
const QR_LIGHT='#e6fff1',QR_DARK='#052018',QR_EDGE='#021009';
const bit=(x,y,k)=>((Math.imul(x+11,73856093)^Math.imul(y+7,19349663)^Math.imul(k+3,83492791))>>>7)%5<2;
function qrPiece(S,k,inside,{finders=[],accent,timing=null,align=null}={}){
  const c=make(S,S),g=c.getContext('2d'),grid=new Array(S*S).fill(null);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(inside(x,y))grid[y*S+x]=bit(x,y,k)?QR_DARK:QR_LIGHT;
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<S&&y<S)grid[y*S+x]=v;};
  if(timing){ // linha e coluna alternadas, como no QR real
    const [tx,ty,len,vertical]=timing;
    for(let i=0;i<len;i++)vertical?set(tx,ty+i,i%2?QR_LIGHT:QR_DARK):set(tx+i,ty,i%2?QR_LIGHT:QR_DARK);
  }
  for(const [fx,fy,s] of finders){
    for(let y=-1;y<=s;y++)for(let x=-1;x<=s;x++)if(grid[(fy+y)*S+fx+x]!==undefined&&inside(fx+x,fy+y))set(fx+x,fy+y,QR_LIGHT); // zona de respiro
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const ring=Math.min(x,y,s-1-x,s-1-y);
      set(fx+x,fy+y,ring===0?QR_DARK:ring===1?QR_LIGHT:accent);
    }
  }
  if(align){const [ax,ay]=align;for(let y=0;y<5;y++)for(let x=0;x<5;x++){const r=Math.max(Math.abs(x-2),Math.abs(y-2));set(ax+x,ay+y,r===2?QR_DARK:r===1?QR_LIGHT:accent);}}
  // Contorno fino em volta do recorte, para o fragmento se destacar no fundo escuro.
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    let v=grid[y*S+x];
    if(!v&&[[1,0],[-1,0],[0,1],[0,-1]].some(([ox,oy])=>{const X=x+ox,Y=y+oy;return X>=0&&Y>=0&&X<S&&Y<S&&grid[Y*S+X]&&grid[Y*S+X]!==QR_EDGE;}))v=QR_EDGE;
    if(v){g.fillStyle=v;g.fillRect(x,y,1,1);}
  }
  return c;
}
// Borda rasgada: alguns módulos da beira somem, sempre do mesmo jeito para cada espécie.
const torn=(x,y,k,depth)=>((Math.imul(x*31+y*17+k*7,2654435761)>>>24)%depth)===0;
export function enemySprites(){
  return [
    // QR Drone: um pedaço quadrado com os três marcadores e uma "asa" de módulos de cada lado.
    qrPiece(15,0,(x,y)=>{
      const body=x>=2&&x<=12&&y>=2&&y<=12,wing=y>=6&&y<=9&&(x<2||x>12);
      return (body&&!(x>=10&&y>=10&&torn(x,y,0,2)))||wing;
    },{finders:[[2,2,5],[8,2,5],[2,8,5]],accent:'#ffc23d'}),
    // Bit Spinner: uma cruz de QR com o marcador no centro; gira em jogo.
    qrPiece(15,1,(x,y)=>{
      const arm=Math.abs(x-7)<=2||Math.abs(y-7)<=2,r=Math.max(Math.abs(x-7),Math.abs(y-7));
      return arm&&r<=7&&!(r===7&&torn(x,y,1,2));
    },{finders:[[5,5,5]],accent:'#b16aff'}),
    // Scanner Fighter: ponta de flecha de QR voltada para baixo, marcadores nas asas.
    qrPiece(16,2,(x,y)=>{
      const half=y<5?8:8-(y-5)*.78,cx=Math.abs(x-7.5);
      return cx<half&&!(y<2&&cx<2)&&!(y>12&&torn(x,y,2,3));
    },{finders:[[1,1,5],[10,1,5]],accent:'#5fe8ff',timing:[6,6,4,false]}),
    // Data Bomber: faixa larga rasgada, com padrão de sincronismo e um marcador central.
    qrPiece(18,3,(x,y)=>{
      if(y<4||y>14)return false;
      if((y===4||y===14)&&torn(x,y,3,2))return false;
      return true;
    },{finders:[[6,6,5]],accent:'#b16aff',timing:[0,5,18,false],align:null}),
    // Glitch Eye: losango de QR com um marcador grande como olho (íris magenta).
    qrPiece(15,4,(x,y)=>Math.abs(x-7)+Math.abs(y-7)<=7&&!(Math.abs(x-7)+Math.abs(y-7)===7&&torn(x,y,4,2)),
      {finders:[[4,4,7]],accent:'#ff4fa3'}),
    // Core Guardian: um bloco de QR quase inteiro, com três marcadores, sincronismo,
    // alinhamento e o canto inferior direito arrancado.
    qrPiece(21,5,(x,y)=>!(x+y>=34&&torn(x,y,5,2))&&!(x+y>=37),
      {finders:[[0,0,7],[14,0,7],[0,14,7]],accent:'#ffc23d',timing:[8,6,5,false],align:[12,12]}),
  ];
}
// Silhueta branca de cada sprite: o inimigo pisca em branco por um instante ao levar dano.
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
