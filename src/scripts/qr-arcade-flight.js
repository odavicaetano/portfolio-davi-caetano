// O celular em pé mantém as 220 colunas originais. Em telas largas, estenda
// o campo de jogo em vez de ampliar a mesma imagem até as bordas do monitor.
export function fieldSize(width,height,touch){
  const portrait=width<=height&&(touch||width<=480);
  const zoom=portrait?Math.max(width/220,height/520):Math.max(1.5,Math.min(2,height/460));
  const h=Math.max(200,Math.round(height/zoom));
  return {w:Math.max(120,Math.round(width*h/height)),h};
}

// Segmento do projétil no referencial da nave, inclusive se ela cruzar o tiro num arrasto.
export function contact(x,y,dx,dy,radius){
  if(radius){
    const c=x*x+y*y-radius*radius;
    if(c<=0)return 0;
    const a=dx*dx+dy*dy,b=x*dx+y*dy,disc=b*b-a*c;
    if(!a||b>=0||disc<0)return -1;
    const t=(-b-Math.sqrt(disc))/a;
    return t<=1?t:-1;
  }
  // Mesma região de dano do casco (14 x 18).
  if((!dx&&Math.abs(x)>7)||(!dy&&Math.abs(y)>9))return -1;
  const ax=dx?(-7-x)/dx:-Infinity,bx=dx?(7-x)/dx:Infinity;
  const ay=dy?(-9-y)/dy:-Infinity,by=dy?(9-y)/dy:Infinity;
  const t=Math.max(0,Math.min(ax,bx),Math.min(ay,by));
  return t<=Math.min(1,Math.max(ax,bx),Math.max(ay,by))?t:-1;
}

export function wavePlan(power,streak,level,width,active){
  const lanes=Math.min(1.6,Math.max(1,width/600));
  const pressure=power+Math.min(1.5,streak*.3);
  const limit=Math.min(24,Math.round((9+power*1.65)*lanes));
  const sparse=active<2+power&&power>=2;
  const interval=Math.max(.31,1.35-Math.min(10,level)*.045-pressure*.145);
  return {limit,interval:Math.max(.20,interval*(sparse?.72:1)/Math.sqrt(lanes))};
}

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
// A entrada lateral termina dentro da arena; a partir daí volta a valer
// o movimento de cada espécie. As coordenadas horizontais são frações da tela.
export function entry(w,h,r,side,index,count,center,curve,swarm){
  const lane=index-(count-1)/2;
  const spacing=Math.min(2*r+9,(w-2*r-8)/count);
  const depth=curve?Math.abs(lane):index;
  const reach=Math.min(w*.42,Math.max(w*.31,76));
  const edge=r+4+spacing*(count-1)/2;
  const mid=clamp(side&&!swarm?(side>0?reach:w-reach):center,edge,w-edge);
  const target=clamp(mid+lane*spacing,r+3,w-r-3);
  // A fila inteira começa fora do campo. O primeiro e o último não saem do mesmo pixel.
  const start=side?(side>0?-r-2-(count-1-index)*spacing:w+r+2+index*spacing):
    clamp(target+(curve?lane*10:0),r+1,w-r-1);
  const y=side?Math.min(h*.28,Math.max(36,h*.13)+depth*(r+3)):-r-2-depth*(swarm?7:11);
  const duration=side?(swarm?Math.min(2.15,h/220):2.25):1.6;
  return {x:start,y,route:{from:start/w,to:target/w,duration,
    bend:curve?(side||Math.sign(lane)||1)*Math.min(25,w*.06):0}};
}
export function advanceEntry(e,w){
  const route=e.route,t=Math.min(1,e.age/route.duration);
  e.x=w*(route.from+(route.to-route.from)*t)+route.bend*Math.sin(t*Math.PI);
  if(t>=1)e.route=null;
}
