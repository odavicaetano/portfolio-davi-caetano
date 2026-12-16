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
// A clean, symmetrical toolbar icon designed at its actual small size.
export const shipIcon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2C9 5 8 9 8 13L3 17v3l7-2 2 2 2-2 7 2v-3l-5-4c0-4-1-8-4-11Z" fill="currentColor"/><path d="M12 6c-1.5 1.8-2 3.5-2 6h4c0-2.5-.5-4.2-2-6Z" fill="#00d084"/><path d="M10 21h4" stroke="#00d084" stroke-width="1.5" stroke-linecap="round"/></svg>';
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
export function speakerIcon(muted=false){
  return '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M2 7h4V5h2V3h3v14H8v-2H6v-2H2z"/><path fill="#00d084" d="M3 8h3v4H3z"/>'+(muted?'<path d="M13 6h2v2h2V6h2v2h-2v4h2v2h-2v-2h-2v2h-2v-2h2V8h-2z"/>':'<path d="M13 6h2v2h1v4h-1v2h-2v-2h1V8h-1zm3-3h2v3h1v8h-1v3h-2v-3h1V6h-1z"/>')+'</svg>';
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
  {name:'Data Bomber',size:32,hp:4,points:40,speed:20,rate:1.4,spread:3},
  {name:'Glitch Eye',size:28,hp:3,points:50,speed:29,rate:1.55,spread:3},
  {name:'Core Guardian',size:76,hp:32,points:250,speed:12,rate:1.15,spread:7}
];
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
      r(x+2,y+2,size-4,size-4,ink);
    };
    const bits=(points,ink=6)=>points.forEach(([x,y])=>r(x,y,1,1,ink));
    if(k===0){
      // Square QR drone, three classic corner targets and a data field.
      r(1,0,11,13,3);r(0,1,13,11,3);r(1,1,11,11,1);
      finder(1,1);finder(7,1);finder(1,7);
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
      r(6,1,2,3,7);r(6,5,2,5,5);r(5,11,4,2,4);r(6,12,2,2,7);
    }else if(k===3){
      // Armored crab-like bomber with two large data tanks, a low
      // belly and separated landing pods instead of another square drone.
      r(4,1,8,12,3);r(1,3,14,10,2);r(0,5,16,6,3);
      r(0,4,16,7,1);
      finder(0,4,7,6);finder(9,4,7,6);
      r(5,2,6,1,5);r(7,0,2,2,7);
      r(4,12,8,2,1);bits([[4,12],[6,12],[9,12],[11,12],[5,13],[10,13]],5);
      sym(1,12,3,3,3);sym(2,13,2,3,6);r(7,14,2,2,7);
    }else if(k===4){
      // Diamond-shaped Glitch Eye, a single extra-large scanning target.
      r(5,0,4,14,3);r(3,2,8,10,3);r(1,4,12,6,3);r(0,6,14,2,4);
      r(4,3,6,8,1);r(2,5,10,4,1);
      finder(4,4,7,7);
      bits([[6,1],[7,2],[2,5],[1,7],[11,6],[12,8],[6,12],[7,13]],5);
    }else{
      // Guardian: wide dreadnought, two big upper finder plates and a
      // lower reactor, each separated by dark channels.
      r(3,0,13,18,2);r(1,2,17,15,3);r(0,4,19,12,3);r(1,3,17,12,1);
      sym(0,5,1,9,6);sym(2,16,4,2,4);sym(3,17,2,2,6);
      finder(1,3,7,7);finder(11,3,7,7);
      finder(6,11,7,6);
      r(9,1,1,8,5);r(8,0,3,1,7);
      bits([[2,11],[3,11],[1,12],[4,13],[2,14],[3,15],[15,11],[16,11],[17,12],[14,13],[16,14],[15,15]],5);
      r(8,18,3,1,7);
    }
    return c;
  });
}
