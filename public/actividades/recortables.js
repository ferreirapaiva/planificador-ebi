/* Rompecabezas para recortar: figuras con formas, tangram, mosaicos, piezas que encajan, tiras con números y simetría.
   Cada figura usa todas las piezas de su hoja, y los moldes tienen el mismo tamaño que las piezas.
   Las medidas de las figuras van con «y» hacia arriba. */
(function(){
'use strict';
const { txt, linea, corte, uni, mez }=APOYOS.kit, { Dw }=APOYOS.emo;
const SIEMPRE=()=>true;
/* sin(sel): la hoja ya muestra cómo se arma, así que no lleva hoja de soluciones */
const def=(id,o)=>{ APOYOS.RECORTABLES.push(id); APOYOS.kit.def(id,{ minimo:[158,208], tema:6, limpia:true, sinConsigna:true, groups:[], ...o }); };
const C={ rojo:'#ff7a6b', azul:'#5b9dff', amarillo:'#ffd24a', verde:'#62c487', violeta:'#a98bf0', naranja:'#ffa552', celeste:'#7fd6e0', rosa:'#ff9cc2' };
const {rojo:R,azul:A,amarillo:Y,verde:V,violeta:M,naranja:N,celeste:E,rosa:P}=C;
const PINTAR=()=>dibPintar(), col=c=>colorDib(c), SOMBRA='#9aa3ad';
const FONDO=['#fff3d6','#e3f2fd','#e5f6ea','#f1eafd','#ffe8ef','#e3f6f8'];
const DIFICIL=(mas=[])=>uni('nivel','Dificultad',[...mas,['lineas','Con las líneas de cada pieza'],['silueta','Solo la sombra (más difícil)']]);

/* ---------- Herramientas ---------- */
function pol(els,pts,fill,lw=.7,fijo){ const X=pts.map(p=>p[0]), Z=pts.map(p=>p[1]), x=Math.min(...X), y=Math.min(...Z), w=Math.max(...X)-x||1, h=Math.max(...Z)-y||1;
  els.push({t:'poly', x, y, w, h, pts:pts.map(p=>[(p[0]-x)/w,(p[1]-y)/h]), fill:fijo?fill:col(fill), stroke:fijo?fill:'#111111', lw, ...(fijo?{fijo:true}:{}) }); }
const caja=(els,x,y,w,h,c,lw=.6)=>els.push({t:'rect', x, y, w, h, r:5, stroke:'#111', lw, fill:col(c)});
const cuad=(els,x,y,w,h,f,stroke,lw)=>els.push({t:'rect', x, y, w, h, r:0, fill:f, ...(stroke?{stroke,lw}:{})});
const limites=f=>{ const X=f.flatMap(p=>p[1].map(q=>q[0])), Z=f.flatMap(p=>p[1].map(q=>q[1])); return [Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]; };
/* Una figura centrada en un recuadro. u: tamaño de la unidad (si falta, el mayor que entra). modo: color | lineas | silueta */
function figura(els,f,x,y,w,h,u,modo){ const [a,b,c,d]=limites(f), k=u||Math.min(w/(c-a),h/(d-b)), ox=x+(w-(c-a)*k)/2-a*k, oy=y+(h-(d-b)*k)/2+d*k;
  f.forEach(([q,p])=>{ const m=p.map(([i,j])=>[ox+i*k,oy-j*k]); if (modo==='silueta') pol(els,m,SOMBRA,.5,true); else pol(els,m,modo==='color'?q:'#ffffff',k<8?.4:.6); }); }
function pasos(els,x,y,w,l){ const cw=w/l.length; l.forEach((t,i)=>{ const px=x+i*cw; els.push({t:'rect', x:px, y, w:7, h:7, r:3.5, stroke:'#111', lw:.6, fill:col('#ffc93c')}); txt(els,String(i+1),px+3.5,y+5.1,12,{b:true}); const L=wrapText(t,11.5,cw-12); L.forEach((q,j)=>txt(els,q,px+9,y+(L.length>1?2.9:5)+j*4.7,11.5,{a:'left'})); }); return 13; }
/* Reparte piezas en filas. Devuelve [x,y] de cada una, o null si no entran */
function repartir(l,w,h,g){ const filas=[]; let f=null; l.forEach((p,i)=>{ if (!f || f.w+p.W+g>w-g){ f={ w:0, h:0, l:[] }; filas.push(f); } f.l.push(i); f.w+=p.W+(f.l.length>1?g:0); f.h=Math.max(f.h,p.H); });
  const alto=filas.reduce((t,q)=>t+q.h,0); if (alto+g*(filas.length+1)>h || filas.some(q=>q.w>w-2*g)) return null;
  const s=(h-alto)/(filas.length+1), r=[]; let y=s; filas.forEach(q=>{ const e=Math.min(14,(w-q.w+g*(q.l.length-1))/(q.l.length+1)), tot=q.l.reduce((t,i)=>t+l[i].W,0)+e*(q.l.length-1); let x=(w-tot)/2; q.l.forEach(i=>{ r[i]=[x,y+(q.h-l[i].H)/2]; x+=l[i].W+e; }); y+=q.h+s; }); return r; }
const solucion=(els,x,y,w)=>{ txt(els,'Una manera de armarlo. Puede haber otras.',x+w/2,y+5,13,{b:true,w}); return 10; };
/* Reparte una lista en hojas sin repetir hasta agotarla */
function tandas(l,n,hojas){ let b=[]; return Array.from({length:hojas},()=>{ const s=[]; while (s.length<Math.min(n,l.length)){ if (!b.length) b=mez(l).filter(k=>!s.includes(k)); s.push(b.shift()); } return s; }); }

/* ---------- Figuras con formas: nueve piezas ---------- */
const medio=(cx,cy,g)=>Array.from({length:33},(_,i)=>{ const a=(g+i*180/32)*Math.PI/180; return [cx+Math.cos(a),cy+Math.sin(a)]; });
const S=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]], T=(...n)=>[[n[0],n[1]],[n[2],n[3]],[n[4],n[5]]];
const FORMAS={
  casa:['Casa',[[A,S(0,0,2)],[R,S(2,0,1,2)],[V,T(-.5,2,1.5,2,1.5,4)],[V,T(1.5,2,3.5,2,1.5,4)],[Y,S(3,0,1)],[Y,S(4,0,1)],[N,T(3,1,4,1,4,2)],[N,T(4,1,5,1,4,2)],[M,medio(-1,0,0)]]],
  robot:['Robot',[[A,S(0,0,2)],[Y,S(0,-1,1)],[Y,S(1,-1,1)],[R,S(0,2,2,1)],[M,medio(1,3,0)],[V,T(0,2,0,0,-2,2)],[V,T(2,2,2,0,4,2)],[N,T(0,-1,-1,-1,0,0)],[N,T(2,-1,3,-1,2,0)]]],
  pez:['Pez',[[M,medio(0,1,90)],[A,S(0,0,2)],[R,S(2,0,1,2)],[V,T(3,1,5,1,5,3)],[V,T(3,1,5,1,5,-1)],[Y,S(0,2,1)],[N,T(1,2,2,2,1,3)],[Y,S(0,-1,1)],[N,T(1,0,2,0,1,-1)]]],
  velero:['Velero',[[R,S(1,0,2,1)],[Y,S(0,0,1)],[Y,S(3,0,1)],[N,T(0,0,0,1,-1,1)],[N,T(4,0,4,1,5,1)],[A,S(2,1,2)],[V,T(2,1,2,3,0,1)],[V,T(2,3,4,3,2,5)],[M,medio(2,0,180)]]],
  cohete:['Cohete',[[A,S(0,0,2)],[R,S(0,2,2,1)],[N,T(0,3,1,3,1,4)],[N,T(1,3,2,3,1,4)],[V,T(0,0,0,2,-2,0)],[V,T(2,0,2,2,4,0)],[Y,S(-2,-1,1)],[Y,S(3,-1,1)],[M,medio(1,0,180)]]],
  tren:['Tren',[[V,T(0,1,2,1,0,3)],[V,T(2,1,2,3,0,3)],[A,S(2,1,2)],[R,S(4,1,2,1)],[M,medio(3,3,0)],[N,T(5,2,6,2,5,3)],[N,T(6,2,6,3,5,3)],[Y,S(.5,0,1)],[Y,S(4.5,0,1)]]],
  camion:['Camión',[[A,S(0,1,2)],[V,T(2,1,4,1,2,3)],[V,T(4,1,4,3,2,3)],[R,S(4,1,1,2)],[Y,S(.5,0,1)],[Y,S(3.5,0,1)],[N,T(5,1,6,1,5,2)],[N,T(4,3,5,3,4,4)],[M,medio(2,3,0)]]],
  barco:['Barco',[[V,T(0,2,2,2,2,0)],[A,S(2,0,2)],[V,T(4,0,4,2,6,2)],[R,S(2,2,2,1)],[Y,S(1,2,1)],[Y,S(4,2,1)],[M,medio(3,3,0)],[N,T(1,2,0,2,1,3)],[N,T(5,2,6,2,5,3)]]],
  castillo:['Castillo',[[A,S(1,0,2)],[R,S(0,0,1,2)],[Y,S(3,0,1)],[Y,S(3,1,1)],[N,T(0,2,1,2,1,3)],[N,T(3,2,4,2,3,3)],[V,T(1,2,3,2,1,4)],[V,T(3,2,3,4,1,4)],[M,medio(2,4,0)]]],
  arbol:['Árbol',[[R,S(-.5,0,1,2)],[A,S(-1,2,2)],[V,T(-1,2,-3,2,-1,4)],[V,T(1,2,3,2,1,4)],[M,medio(0,4,0)],[Y,S(-1.5,0,1)],[Y,S(.5,0,1)],[N,T(-1.5,0,-2.5,0,-1.5,1)],[N,T(1.5,0,2.5,0,1.5,1)]]],
  flor:['Flor',[[Y,S(-1,-1,1)],[Y,S(0,-1,1)],[R,S(-.5,0,1,2)],[N,T(.5,0,.5,1,1.5,1)],[N,T(-.5,0,-.5,1,-1.5,1)],[A,S(-1,2,2)],[V,T(-1,2,-1,4,-3,4)],[V,T(1,2,1,4,3,4)],[M,medio(0,4,0)]]],
  pato:['Pato',[[A,S(0,0,2)],[V,T(0,0,0,2,-2,2)],[V,T(2,0,2,2,4,2)],[Y,S(3,2,1)],[Y,S(3,3,1)],[N,T(4,3,4,4,5,3)],[N,T(3,4,4,4,3,5)],[M,medio(1,2,0)],[R,S(0,-1,2,1)]]],
};
const GF={ a:['casa','robot','pez','velero'], b:['cohete','tren','camion','barco'], c:['castillo','arbol','flor','pato'] };
const UF=17;   // milímetros de cada cuadradito: igual en las piezas y en los moldes
def('reFormas',{ name:'Figuras con formas', desc:'Nueve formas para recortar y armar doce figuras, con moldes del mismo tamaño.',
  groups:[uni('figs','Figuras',[['a','Casa, robot, pez y velero'],['b','Cohete, tren, camión y barco'],['c','Castillo, árbol, flor y pato']]),uni('modo','Qué sale',[['todo','Las piezas y los moldes (3 hojas)'],['piezas','Solo las piezas y los modelos (1 hoja)'],['moldes','Solo los moldes (2 hojas)']]),{ ...DIFICIL([['uno','Uno de cada uno']]), label:'Moldes', showIf:s=>s.modo!=='piezas' }],
  nota:'Conviene imprimir las piezas en cartulina o pegarlas sobre cartón antes de recortar. Imprimí las piezas y los moldes con el mismo tamaño de hoja, para que coincidan.',
  noKey:sel=>sel.modo==='piezas', conSolucion:d=>d.m!=='piezas',
  hojas:(sel,n)=>Array.from({length:n},()=>{ const l=GF[sel.figs]||GF.a, m=[0,2].map(i=>({ m:'moldes', n:sel.nivel, l:l.slice(i,i+2) })); return [...(sel.modo==='moldes'?[]:[{ m:'piezas', l }]),...(sel.modo==='piezas'?[]:m)]; }).flat(),
  draw(els,d,x,y,w,h,key){
    if (d.m==='piezas'){ const fin=y+h, u=UF; y+=pasos(els,x,y,w,['Recortá las nueve piezas.','Elegí un modelo.','Usá todas, sin encimarlas.']);
      const alto=u*4+33; corte(els,x,y,w,alto); const ox=x+(w-6*u-20)/2, oy=y+8, g=10, pz=(c,l,a,b)=>pol(els,l.map(([i,j])=>[a+i*u,b+j*u]),c), tri=k=>[[0,0],[k,k],[0,k]];
      pz(A,S(0,0,2),ox,oy); pz(V,tri(2),ox+2*u+g,oy); pz(V,tri(2),ox+4*u+2*g,oy);
      const y2=oy+2*u+12; pz(R,S(0,0,2,1),ox,y2); pz(M,medio(1,1,180),ox+2*u+g,y2); pz(Y,S(0,0,1),ox+4*u+2*g,y2); pz(Y,S(0,0,1),ox+5*u+2*g+6,y2); pz(N,tri(1),ox,y2+u+6); pz(N,tri(1),ox+u+8,y2+u+6); txt(els,'Cada pieza se puede girar y dar vuelta.',ox+4*u+g,y2+1.55*u+6,12,{c:'#555',w:4*u});
      y+=alto+6; const cw=(w-4)/2, ch=(fin-y-4)/2; d.l.forEach((k,i)=>{ const [t,f]=FORMAS[k], px=x+(i%2)*(cw+4), py=y+Math.floor(i/2)*(ch+4); caja(els,px,py,cw,ch,FONDO[i]); txt(els,t,px+6,py+8,14,{a:'left',b:true}); figura(els,f,px+20,py+4,cw-24,ch-8,0,'color'); }); return; }
    if (key) y+=solucion(els,x,y,w); else { txt(els,'Cubrí cada molde con las nueve piezas. Tienen el mismo tamaño.',x+w/2,y+5,13,{b:true,w}); y+=10; } h-=10; const a=(h-5)/2;
    d.l.forEach((k,i)=>{ const [t,f]=FORMAS[k], py=y+i*(a+5), m=d.n==='uno'?(i?'silueta':'lineas'):d.n; caja(els,x,py,w,a,'#ffffff'); txt(els,t,x+6,py+9,16,{a:'left',b:true}); if (!key) txt(els,m==='silueta'?'Solo la sombra':'Con líneas',x+w-6,py+9,11,{a:'right',c:'#555'}); figura(els,f,x,py+1,w,a-2,UF,key?'color':m); }); } });

/* ---------- Tangram ----------
   Cada pieza se escribe con su punta principal (x,y) y su giro, en octavos de vuelta.
   G y H: triángulos grandes; D: mediano; I y J: chicos; Q: cuadrado; L y Z: romboide, de un lado y del otro. */
const q=Math.SQRT1_2, c=Math.SQRT2, paso=(g,k=1)=>[Math.cos(g*Math.PI/4)*k,Math.sin(g*Math.PI/4)*k];
const PT={ G:[R,2],H:[A,2],D:[V,c],I:[N,1],J:[E,1],Q:[Y],L:[M],Z:[M] };
function pieza(k,x,y,g){ const mas=(a,b)=>[a[0]+b[0],a[1]+b[1]], o=[x,y], s=PT[k][1];
  if (s) return [o,mas(o,paso(g,s)),mas(o,paso(g+2,s))];
  const e=paso(g), f= k==='Q'?paso(g+2):paso(g+(k==='L'?1:3),c); return [o,mas(o,e),mas(mas(o,e),f),mas(o,f)]; }
const tan=(nombre,...l)=>[nombre,l.map(([k,...a])=>[PT[k][0],pieza(k,...a)])];
/* las cinco piezas menores forman un cuadrado igual al de las dos grandes */
const chicas=(x,y)=>[['D',x+1,y+1,5],['Q',x,y+1,0],['I',x,y+1,6],['L',x+1,y+2,6],['J',x+2,y+2,4]];
const TAN={
  gato:tan('Gato',['Q',0,0,1],['I',0,2*q,3],['J',0,2*q,7],['G',0,-2,0],['H',2,0,4],['D',-1,-1,7],['L',2,-2,0]),
  pez:tan('Pez',['G',0,c,5],['H',0,-c,1],['D',c,0,7],['I',c+1,1,6],['J',c+1,-1,0],['L',0,c,7],['Q',q,-q,7]),
  pajaro:tan('Pájaro',['G',2,0,2],['H',2,2,6],['Q',3,2,0],['I',4,2,0],['L',0,0,4],['D',2,0,5],['J',3,3,0]),
  cisne:tan('Cisne',['G',2,2,4],['H',2,0,0],['D',1,1,5],['I',0,1,0],['Z',0,2,0],['Q',-1,3,0],['J',-1,3,2]),
  conejo:tan('Conejo',['G',0,0,0],['H',2,2,4],['Q',1,2,0],['Z',1,3,0],['I',2,2,0],['J',0,0,2],['D',3,1,5]),
  zorro:tan('Zorro',['G',0,2,4],['H',0,2,6],['I',-2,2,0],['J',2,2,2],['D',0,0,5],['Q',-1,-2,0],['L',0,-2,0]),
  perro:tan('Perro',['G',0,3,6],['H',2,1,2],['D',3,3,3],['I',0,1,6],['J',2,1,4],['L',0,2,2],['Q',-2,3,0]),
  tortuga:tan('Tortuga',['G',0,0,0],['H',0,0,2],['D',0,-1,1],['I',-2,0,6],['J',2,0,4],['L',2,0,0],['Q',3,1,0]),
  casa:tan('Casa',['G',0,0,0],['H',2,2,4],['I',0,2,2],['Q',0,2,0],['J',1,2,0],['Z',2,2,0],['D',1,4,5]),
  velero:tan('Velero',['G',0,0,2],['H',0,0,0],['I',-1,0,4],['Q',-1,-1,0],['J',0,-1,0],['D',1,-1,1],['Z',0,3,6]),
  cohete:tan('Cohete',['G',0,1,0],['H',2,3,4],['D',1,4,5],['Z',0,1,2],['I',2,1,0],['J',3,1,4],['Q',1,1,5]),
  vela:tan('Vela',['G',0,0,4],['H',0,0,6],['D',0,-2,5],['Q',-.5,0,0],['I',-.5,1,0],['J',.5,2,4],['L',-q/2,2,1]),
  pino:tan('Pino',['G',0,c,5],['H',0,2*c,5],['D',0,2*c+1,5],['I',0,2*c+1,0],['J',0,2*c+1,2],['Q',-.5,-1,0],['L',-1,-2,0]),
  tetera:tan('Tetera',['G',0,0,0],['H',2,2,4],['D',1,3,5],['Q',1,3,1],['Z',2,1,6],['I',0,2,4],['J',0,0,2]),
  flecha:tan('Flecha',['G',0,0,0],['H',0,0,6],...chicas(-2,-1)),
  puente:tan('Puente',['G',0,2,6],['H',5,2,4],['I',1,2,2],['Q',1,2,0],['J',2,3,6],['L',2,2,0],['D',4,3,5]),
  poncho:tan('Caminando',['G',0,2,0],['H',0,2,2],['Q',0,4,1],['L',-1,1,0],['D',1,2,5],['I',-1,1,6],['J',1,1,6]),
  corriendo:tan('Corriendo',['G',0,2,6],['H',2,2,2],['Q',2,4,1],['L',1,1,6],['I',2,-1,0],['D',0,0,3],['J',0,2,4]),
  sentada:tan('Leyendo',['G',0,2,0],['H',2,2,4],['Q',0,4,1],['L',1,3,7],['I',2,0,0],['D',1,1,5],['J',0,1,0]),
  bailando:tan('Bailando',['G',0,2,1],['H',0,2,5],['Q',0,2+c,1],['L',c,2+c,1],['D',-c,2+c,2],['I',-c,2-c,4],['J',c,2-c,6]),
  get cuadrado(){ return ['Cuadrado',CUAD]; },
  triangulo:tan('Triángulo',['G',2,0,0],['H',0,2,0],...chicas(0,0)),
  rectangulo:tan('Rectángulo',['G',0,0,0],['H',2,2,4],...chicas(2,0)),
  romboide:tan('Romboide',['G',2,0,2],['H',4,2,6],...chicas(2,0)),
};
const GT={ animales:['gato','pez','pajaro','cisne','conejo','zorro','perro','tortuga'], objetos:['casa','velero','cohete','vela','pino','tetera','flecha','puente'], personas:['poncho','corriendo','sentada','bailando'], formas:['cuadrado','triangulo','rectangulo','romboide'] };
const CUAD=[[R,[[0,0],[4,0],[2,2]]],[A,[[0,0],[0,4],[2,2]]],[V,[[2,4],[4,4],[4,2]]],[N,[[3,1],[4,0],[4,2]]],[Y,[[2,2],[3,1],[4,2],[3,3]]],[E,[[2,2],[3,3],[1,3]]],[M,[[0,4],[2,4],[3,3],[1,3]]]];
def('reTangram',{ name:'Tangram', desc:'El juego de las siete piezas, con 24 modelos: animales, objetos, personas y formas.',
  groups:[uni('grupo','Modelos',[['animales','Animales'],['objetos','Objetos'],['personas','Personas'],['formas','Formas geométricas'],['mezcla','De todo un poco']]),DIFICIL([['color','Con colores (más fácil)']]),uni('modo','Qué sale',[['piezas','Las piezas y tres modelos'],['tarjetas','Solo tarjetas con modelos']])],
  nota:'Conviene imprimir las piezas en cartulina o pegarlas sobre cartón antes de recortar. El romboide es la única pieza que a veces hay que dar vuelta: se puede pintar también del otro lado.',
  noKey:sel=>sel.nivel==='color',
  hojas:(sel,n)=>{ const l=GT[sel.grupo]||Object.values(GT).flat(), t=sel.modo==='tarjetas'; return tandas(l,t?(l.length<8?4:8):3,n).map(f=>({ m:sel.modo, n:sel.nivel, f })); },
  draw(els,d,x,y,w,h,key){ const fin=y+h;
    if (key) y+=solucion(els,x,y,w);
    else if (d.m==='tarjetas'){ txt(els,'Armá cada figura con las siete piezas del tangram, sin encimarlas.',x+w/2,y+5,13,{b:true,w}); y+=10; }
    else { y+=pasos(els,x,y,w,['Recortá las siete piezas por las líneas.','Elegí una figura.','Usá todas. Se pueden girar y dar vuelta.']); const s=Math.min(w*.72,(fin-y)*.55); corte(els,x,y,w,s+8); figura(els,CUAD,x,y+4,w,s,s/4,'color'); y+=s+13; }
    const k=d.f.length, cs=k===3?(key?1:3):2, fs=Math.ceil(k/cs), cw=(w-4*(cs-1))/cs, ch=(fin-y-4*(fs-1))/fs;
    d.f.forEach((id,i)=>{ const [t,f]=TAN[id], px=x+(i%cs)*(cw+4), py=y+Math.floor(i/cs)*(ch+4); if (d.m==='tarjetas' && !key) corte(els,px,py,cw,ch); else caja(els,px,py,cw,ch,key?'#ffffff':FONDO[i%6]); txt(els,t,px+cw/2,py+8,14,{b:true}); figura(els,f,px+5,py+12,cw-10,ch-16,0,key?'color':d.n); }); } });

/* ---------- Mosaicos: hexágonos, trapecios, rombos y triángulos ---------- */
const D6=i=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)], su=(...l)=>l.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]), O=[0,0], SEIS=[0,1,2,3,4,5];
const hexa=(o=O)=>[Y,SEIS.map(i=>su(o,D6(i)))], trap=i=>[0,1,2,3].map(j=>D6(i+j));
const MOS={
  copo:['Copo de nieve',[hexa(),...SEIS.map(i=>[V,[D6(i),su(D6(i),D6(i+1)),D6(i+1)]]),...SEIS.map(i=>[A,[D6(i),su(D6(i),D6(i+1)),su(D6(i),D6(i)),su(D6(i),D6(i-1))]])]],
  rueda:['Estrella escondida',[...SEIS.map(i=>[i%2?R:N,[O,D6(i),su(D6(i),D6(i+1)),D6(i+1)]]),...SEIS.map(i=>[E,[D6(i),su(D6(i),D6(i+1)),su(D6(i),D6(i)),su(D6(i),D6(i-1))]])]],
  panal:['Flor de trapecios',[hexa(),...SEIS.map(i=>[i%2?M:P,[D6(i),su(D6(i),D6(i)),su(D6(i+1),D6(i+1)),D6(i+1)]])]],
  estrella:['Estrella',[[R,trap(0)],[R,trap(3)],...SEIS.map(i=>[V,[D6(i),su(D6(i),D6(i+1)),D6(i+1)]])]],
  pez:['Pez',[hexa(),[A,[D6(0),su(D6(0),D6(1)),su(D6(0),D6(0),D6(1)),su(D6(0),D6(0))]],[A,[D6(0),su(D6(0),D6(0)),su(D6(0),D6(0),D6(5)),su(D6(0),D6(5))]],[V,[D6(1),su(D6(1),D6(2)),D6(2)]],[V,[D6(4),su(D6(4),D6(5)),D6(5)]]]],
  mariposa:['Mariposa',[[A,[O,D6(1),su(D6(1),D6(2)),D6(2)]],hexa(D6(0)),hexa(D6(3)),[V,[O,D6(4),D6(5)]],...[0,3].flatMap(k=>[[1,2],[4,5]].map(([a,b])=>[V,[su(D6(k),D6(a)),su(D6(k),D6(a),D6(b)),su(D6(k),D6(b))]]))]],
};
def('reMosaico',{ name:'Mosaicos de colores', desc:'Cubrir seis moldes con hexágonos, trapecios, rombos y triángulos, sin dejar huecos.',
  groups:[uni('cual','Molde',[['pez','Pez (5 piezas)'],['panal','Flor de trapecios (7 piezas)'],['estrella','Estrella (8 piezas)'],['mariposa','Mariposa (8 piezas)'],['rueda','Estrella escondida (12 piezas)'],['copo','Copo de nieve (13 piezas)'],['todos','Uno distinto en cada hoja']]),DIFICIL()],
  hojas:(sel,n)=>{ const l=Object.keys(MOS), o=tandas(l,l.length,1)[0]; return Array.from({length:n},(_,i)=>({ k:MOS[sel.cual]?sel.cual:o[i%l.length], n:sel.nivel })); },
  noKey:sel=>sel.nivel==='lineas',
  draw(els,d,x,y,w,h,key){ const fin=y+h, [t,f]=MOS[d.k], n=f.length, [a,b,c2,e]=limites(f);
    if (key){ y+=solucion(els,x,y,w); caja(els,x,y,w,fin-y,'#ffffff'); txt(els,t,x+w/2,y+11,18,{b:true}); figura(els,f,x+12,y+18,w-24,fin-y-28,0,'color'); return; }
    y+=pasos(els,x,y,w,[`Recortá las ${['cinco','seis','siete','ocho','nueve','diez','once','doce','trece'][n-5]} piezas.`,'Cubrí el molde sin dejar huecos.','Inventá otro mosaico.']);
    const con=d.n==='lineas', libre=w-(con?58:12); let u=Math.min(30,libre/(c2-a),(fin-y)*.5/(e-b)), pos, by, pz;
    for (;;u-=.5){ by=y+(e-b)*u+12+5; pz=f.map(([q2,p])=>{ let r=p; if (p.length===4){ let mejor=null; for (let g=0;g<6;g++){ const v=p.map(([i,j])=>{ const z=D6(g); return [i*z[0]-j*z[1],i*z[1]+j*z[0]]; }), L=limites([[0,v]]); if (!mejor || L[3]-L[1]<mejor[1]-.01) mejor=[v,L[3]-L[1]]; } r=mejor[0]; } const L=limites([[0,r]]); return { q:q2, r, L, W:(L[2]-L[0])*u, H:(L[3]-L[1])*u }; }).sort((p1,p2)=>p2.W*p2.H-p1.W*p1.H || p1.q.localeCompare(p2.q)); pos=repartir(pz,w,fin-by,4); if (pos || u<8) break; }
    caja(els,x,y,w,by-y-5,'#ffffff'); txt(els,t,x+6,y+9,15,{a:'left',b:true}); if (con){ txt(els,'Así queda:',x+6,y+18,12,{a:'left'}); figura(els,f,x+5,y+20,46,by-y-30,0,'color'); }
    figura(els,f,con?x+54:x,y+1,con?w-56:w,by-y-7,u,d.n); corte(els,x,by,w,fin-by);
    pz.forEach((p,i)=>pol(els,p.r.map(([a1,b1])=>[x+pos[i][0]+(a1-p.L[0])*u,by+pos[i][1]+(p.L[3]-b1)*u]),p.q)); } });

/* ---------- Piezas que encajan ---------- */
const TAB=/*TAB*/['cccc abbb aaab', 'aaab cabb cccb', 'bbba dbaa dcca ddcc', 'addd accd aacc bbbb', 'aabbb accbd accdd eeeed', 'ccccd bbbad beaad eeead', 'aabbbb aaeedd feeddc fffccc', 'ffaccc ffaacd eeeadd ebbbbd', 'bbbbc adbcc adcce addee aadee', 'aaeeb aeeeb acbbb accdd ccddd', 'ffaaaa effabb efccbd eccbbd eecddd', 'bbbeee bfeedd bffaad ffccad cccaad'].map(t=>t.split(' '))/*FIN*/;
const CL=[R,A,Y,V,M,N,E,P];
function encaje(els,cel,px,py,u,fill){ const h=new Set(cel.map(p=>p.join())); cel.forEach(([i,j])=>cuad(els,px+i*u,py+j*u,u+.05,u+.05,col(fill)));
  cel.forEach(([i,j])=>{ const X=px+i*u, Z=py+j*u, n=(a,b)=>h.has([a,b].join()); [[n(i,j-1),X,Z,X+u,Z],[n(i,j+1),X,Z+u,X+u,Z+u],[n(i-1,j),X,Z,X,Z+u],[n(i+1,j),X+u,Z,X+u,Z+u]].forEach(([v,a,b,e,g])=>linea(els,a,b,e,g,v?.25:.9,v?'#777':'#111')); }); }
const celdas=(l,z)=>{ const r=[]; l.forEach((f,j)=>[...f].forEach((v,i)=>{ if (v===z) r.push([i,j]); })); return r; };
const NUM=['cero','una','dos','tres','cuatro','cinco','seis','siete','ocho'];
def('reEncajar',{ name:'Encajá las piezas', desc:'Doce tableros para llenar sin dejar huecos, de fáciles a difíciles.',
  groups:[uni('tab','Tablero',[['facil','Fáciles: del 1 al 4'],['medio','Medianos: del 5 al 8'],['dificil','Difíciles: del 9 al 12']])],
  hojas:(sel,n)=>{ const b={ facil:0, medio:4, dificil:8 }[sel.tab]||0; let l=[]; return Array.from({length:n},()=>{ if (!l.length) l=mez([0,1,2,3]); return { i:b+l.shift() }; }); },
  draw(els,d,x,y,w,h,key){ const fin=y+h, l=TAB[d.i], f=l.length, k=l[0].length, let1=[...new Set(l.join(''))].sort();
    if (key) y+=solucion(els,x,y,w); else y+=pasos(els,x,y,w,[`Recortá las ${NUM[let1.length]} piezas.`,'Llená el tablero sin dejar huecos.','¿Hay otra manera?']);
    /* cada pieza sale girada al azar (siempre igual para el mismo tablero) */
    const pz=let1.map((z,n)=>{ let cel=celdas(l,z); for (let g=(d.i+n*3)%4;g>0;g--) cel=cel.map(([i,j])=>[-j,i]); const a=Math.min(...cel.map(p=>p[0])), b=Math.min(...cel.map(p=>p[1])); cel=cel.map(([i,j])=>[i-a,j-b]); return { cel, c:CL[n], w:Math.max(...cel.map(p=>p[0]))+1, h:Math.max(...cel.map(p=>p[1]))+1 }; });
    let u=Math.min(24,(w-20)/k), pos, by; for (;;u-=.5){ by=y+f*u+22; pz.forEach(p=>{ p.W=p.w*u; p.H=p.h*u; }); pos=repartir(pz,w,fin-by,5); if (pos || u<8) break; }
    if (key) u=Math.min(26,(w-20)/k,(fin-y-24)/f); const bx=x+(w-k*u)/2, ty=y+12;
    caja(els,x,y,w,f*u+17,'#eef4f4'); txt(els,`Tablero ${d.i+1}`,x+w/2,y+8.5,14,{b:true}); for (let j=0;j<f;j++) for (let i=0;i<k;i++) cuad(els,bx+i*u,ty+j*u,u,u,'#ffffff','#99aaaa',.4); els.push({t:'rect', x:bx, y:ty, w:k*u, h:f*u, r:0, stroke:'#111', lw:1.1});
    if (key){ let1.forEach((z,n)=>encaje(els,celdas(l,z),bx,ty,u,CL[n])); return; }
    corte(els,x,by,w,fin-by); pz.forEach((p,i)=>encaje(els,p.cel,x+pos[i][0],by+pos[i][1],u,p.c)); } });

/* ---------- Tiras con números: [cielo, suelo, altura del suelo, cerros o no, dibujos: nombre, x, y, tamaño (de 0 a 1)] ---------- */
const ESC={
  granja:['La granja','#cfeeff','#b9e6a5',.62,1,[['x_sol',.05,.04,.2],['x_solnube',.66,.02,.24],['casa',.3,.33,.38],['arbol',.71,.37,.28],['vaca',.03,.52,.3],['oveja',.4,.68,.25],['gallina',.72,.7,.22],['girasol',.03,.79,.16],['pollito',.24,.82,.14],['flor',.7,.9,.09]]],
  mar:['El mar','#d9f3ff','#92d3f5',.34,0,[['x_sol',.72,.02,.2],['nube',.08,.03,.22],['barco',.34,.1,.34],['delfin',.04,.37,.32],['tortuga',.62,.42,.3],['pez',.34,.55,.24],['pez',.06,.7,.18],['pez',.72,.72,.22]]],
  ciudad:['La ciudad','#cfeeff','#d5d9df',.56,0,[['nube',.06,.05,.22],['avion',.4,.03,.22],['x_sol',.76,.03,.18],['escuela',.02,.27,.34],['hospital',.35,.23,.36],['casa',.7,.29,.28],['taxi',.04,.62,.3],['bicicleta',.4,.66,.24],['auto',.68,.62,.28],['perro',.16,.84,.16],['gato',.7,.84,.15]]],
  selva:['La selva','#e2f7e4','#a5d98d',.6,1,[['x_sol',.06,.03,.18],['nube',.64,.04,.24],['arbol',0,.24,.34],['mono',.36,.2,.2],['jirafa',.64,.28,.34],['elefante',.3,.45,.34],['leon',.03,.66,.28],['tortuga',.4,.78,.24],['arana',.7,.7,.2],['mariposa',.44,.09,.13]]],
  bosque:['El bosque','#d9ecff','#9fd29a',.55,1,[['luna',.74,.03,.18],['estrella',.08,.05,.1],['estrella',.34,.1,.08],['estrella',.56,.04,.1],['arbol',.01,.2,.34],['arbol',.36,.26,.28],['arbol',.66,.21,.34],['oso',.06,.57,.28],['zorro',.4,.56,.25],['conejo',.7,.6,.23],['hormiga',.14,.84,.13],['oruga',.42,.82,.17],['nido',.74,.83,.15]]],
  fiesta:['La fiesta','#fff0d2','#ffd3e1',.62,0,[['globo',.03,.05,.22],['globo',.27,.02,.18],['globo',.55,.02,.18],['globo',.75,.05,.22],['payaso',.3,.26,.4],['x_caja',.02,.38,.28],['guitarra',.7,.36,.28],['helado',.05,.7,.2],['k_jugo',.3,.73,.18],['wafle',.52,.73,.2],['frutilla',.77,.72,.18]]],
};
const SERIE={ 1:i=>i, 2:i=>i*2, 5:i=>i*5, 10:i=>i*10, 100:i=>i*100, f:i=>(i/10).toFixed(1).replace('.',',') };
def('reTiras',{ name:'Rompecabezas de números', desc:'Cortar un dibujo en tiras y ordenar los números para volver a verlo.', noKey:SIEMPRE,
  groups:[uni('dib','Dibujo',Object.entries(ESC).map(([k,e])=>[k,e[0]])),uni('serie','Números',[['1','De 1 en 1'],['2','De 2 en 2'],['5','De 5 en 5'],['10','De 10 en 10'],['100','De 100 en 100'],['f','Décimos: 0,1; 0,2; 0,3…']],'10')],
  hojas:(sel,n)=>{ const l=Object.keys(ESC), a=Math.max(0,l.indexOf(sel.dib)); return Array.from({length:n},(_,i)=>({ k:l[(a+i)%l.length], s:sel.serie })); },
  draw(els,d,x,y,w,h){ const fin=y+h, e=ESC[d.k]; y+=pasos(els,x,y,w,['Cortá por las líneas punteadas.','Mezclá las tiras.','Ordená los números y mirá el dibujo.']); const n=10, cw=w/n, nh=16, a=fin-y-nh, yb=y+a, suelo=y+a*e[3];
    cuad(els,x,y,w,a,col(e[1])); cuad(els,x,suelo,w,yb-suelo,col(e[2])); if (e[4]){ pol(els,[[x,suelo],[x+w*.28,y+a*.3],[x+w*.56,suelo]],'#9ad0b4',.5); pol(els,[[x+w*.4,suelo],[x+w*.7,y+a*.24],[x+w,suelo]],'#86c3a5',.5); } else linea(els,x,suelo,x+w,suelo,.5,'#111');
    e[5].forEach(([k,i,j,t])=>{ const s=Math.min(t*w,t*a*.87); Dw(els,k,x+i*w+(t*w-s)/2,y+j*a,s); });
    for (let i=0;i<n;i++){ cuad(els,x+i*cw,yb,cw,nh,col(CL[i%8]),'#111',.6); txt(els,String(SERIE[d.s](i+1)),x+(i+.5)*cw,yb+nh/2+2.6,d.s==='100'?17:20,{b:true}); if (i) linea(els,x+i*cw,y,x+i*cw,yb+nh,.7,'#111',true); } els.push({t:'rect', x, y, w, h:a+nh, r:0, stroke:'#111', lw:.9}); } });

/* ---------- La otra mitad: mitad izquierda de cada dibujo; el espejo va a la derecha ---------- */
const CM={ r:[R,'R','rojo'], a:[A,'A','azul'], m:[Y,'M','amarillo'], v:[V,'V','verde'], l:[M,'L','lila'], n:[N,'N','naranja'], c:[E,'C','celeste'], s:[P,'S','rosa'] };
const MITAD={
  mariposa:['Mariposa','l...l .l..l nnn.l naanl nannl nnnnl .annl .nn.l'], corazon:['Corazón','.rr.. rrrr. rrrrr rrrrr .rrrr ..rrr ...rr ....r'], casa:['Casa','....r ...rr ..rrr .rrrr .mmmm .mcmm .mmma .mmma'],
  arbol:['Árbol','....v ...vv ..vvv ...vv ..vvv .vvvv ....n ....n'], gato:['Gato','n.... nn... nnnnn nvvnn nnnnn nnnns .nnnn ..nnn'], flor:['Flor','...ss ..sss .ssmm .ssmm ..sss .v.sv .vv.v ..vvv'],
  cohete:['Cohete','....r ...rr ...aa ...am ...aa ..raa .rraa ....m'], robot:['Robot','....r ..aaa ..ama ..aaa n.nnn nnnmn ..nnn ..a..'], rana:['Rana','.vv.. vmmv. vmavv vvvvv vrrrr vvvvv .vvvv vvv..'], corona:['Corona','m...m mm.mm mmmmm mrmam mmmmm'],
};
def('reMitad',{ name:'La otra mitad', desc:'Completar diez dibujos pegando cuadraditos de colores, como en un espejo.',
  groups:[uni('cual','Dibujo',[...Object.entries(MITAD).map(([k,v])=>[k,v[0]]),['todos','Uno distinto en cada hoja']])],
  hojas:(sel,n)=>{ const l=Object.keys(MITAD), o=mez(l); return Array.from({length:n},(_,i)=>({ k:MITAD[sel.cual]?sel.cual:o[i%l.length] })); },
  draw(els,d,x,y,w,h,key){ const fin=y+h, l=MITAD[d.k][1].split(' '), f=l.length, k=5; if (key) y+=solucionMitad(els,x,y,w); else y+=pasos(els,x,y,w,['Recortá los cuadraditos.','Completá la otra mitad, como en un espejo.','Revisá y pegalos.']);
    const t=[...l.join('').replace(/\./g,'')].sort(), usados=[...new Set(t)], g=1.6, letras=PINTAR(); let u=17.5, cols, filas; for (;;u-=.5){ cols=Math.floor((w-8+g)/(u+g)); filas=Math.ceil(t.length/cols); if (f*u+24+12+filas*(u+g)+4<=fin-y || u<7) break; }
    const bx=x+w/2-k*u, ty=y+10, celda=(v,px,py,lw,s)=>{ cuad(els,px,py,u,u,v==='.'?'#ffffff':col(CM[v][0]),s,lw); if (letras && v!=='.') txt(els,CM[v][1],px+u/2,py+u/2+1.9,13,{b:true}); };
    caja(els,x,y,w,f*u+15,'#eef4f4'); l.forEach((r,j)=>[...r].forEach((v,i)=>{ celda(v,bx+i*u,ty+j*u,.35,'#8a949c'); celda(key?v:'.',bx+(2*k-1-i)*u,ty+j*u,.35,'#8a949c'); }));
    linea(els,x+w/2,y+8,x+w/2,ty+f*u+2,1.1,'#d6336c',true); txt(els,'espejo',x+w/2,y+6,10.5,{c:'#d6336c',b:true}); if (key) return;
    const by=y+f*u+20; corte(els,x,by,w,fin-by); txt(els,letras?'Pintalos antes de recortar: '+usados.map(z=>`${CM[z][1]} ${CM[z][2]}`).join(', ')+'.':`Son ${t.length} cuadraditos.`,x+5,by+6.5,11.5,{a:'left',w:w-10}); const ox=x+(w-cols*(u+g)+g)/2; t.forEach((v,i)=>celda(v,ox+(i%cols)*(u+g),by+10+Math.floor(i/cols)*(u+g),.5,'#111')); } });
const solucionMitad=(els,x,y,w)=>{ txt(els,'Así queda el dibujo completo.',x+w/2,y+5,13,{b:true,w}); return 10; };
APOYOS.RECORTA_DATOS={ FORMAS, TAN, MOS, TAB, CUAD, MITAD };
})();
