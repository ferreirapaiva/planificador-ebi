/* «Apoyos»: materiales para estudiantes con dificultades en el aprendizaje.
   Menú propio dentro de Hojas. Cada actividad es una hoja entera que se dibuja sola.
   Se busca por lo que se quiere trabajar, sin nombres de diagnósticos. Usa los pictogramas de pictogramas.js. */
(function(){
'use strict';
const TEMAS=['Atención','Funciones ejecutivas','Memoria y razonamiento','Motricidad y percepción','Lenguaje y comunicación','Emociones y convivencia','Para recortar y plastificar'];
const AP={}, ORDEN=[];
let sinPic=false;
const def=(id,o)=>{ AP[id]=o; ORDEN.push(id); };
const R=n=>Math.floor(Math.random()*n);
const uno=a=>a[R(a.length)];
const mez=a=>{ const b=[...a]; for (let i=b.length-1;i>0;i--){ const j=R(i+1); [b[i],b[j]]=[b[j],b[i]]; } return b; };
const tomar=(a,n)=>mez(a).slice(0,n);
const poco=()=>!!(OPT.ap && OPT.ap.pocos) || OPT.grado===-3 || OPT.grado===-2;   // en Inicial 3 y 4, menos y más grande
const L=s=>s.split(' ');
const nom=k=>k.replace(/^[a-z]_/,'').replace(/_/g,' ');
const COSAS={
  animales:L('perro gato pez pájaro caballo vaca gallina conejo pato oveja cerdo elefante león mono tortuga rana mariposa abeja'),
  comida:L('pan banana manzana naranja uva leche galletas'),
  ropa:L('remera pantalón gorro medias buzo zapatos campera'),
  útiles:L('cuaderno lápiz goma tijera pegamento regla cartuchera libro'),
  transportes:L('auto ómnibus bicicleta tren avión barco'),
};
const TODAS=Object.values(COSAS).flat();
const FORMAS=['circulo','cuadrado','triangulo','estrella','corazon','rombo'];
const COLORES=['rojo','azul','amarillo','verde','naranja','violeta'];
const HEX={rojo:'#e53935',azul:'#1e73e8',amarillo:'#c9a100',verde:'#2e7d32',naranja:'#e65100',violeta:'#8e24aa'};
const EL={circulo:'el círculo',cuadrado:'el cuadrado',triangulo:'el triángulo',estrella:'la estrella',corazon:'el corazón',rombo:'el rombo'};
const LOS={circulo:'los círculos',cuadrado:'los cuadrados',triangulo:'los triángulos',estrella:'las estrellas',corazon:'los corazones',rombo:'los rombos'};
const PL={rojo:'rojos',azul:'azules',amarillo:'amarillos',verde:'verdes',naranja:'naranjas',violeta:'violetas'};
const PLF={rojo:'rojas',azul:'azules',amarillo:'amarillas',verde:'verdes',naranja:'naranjas',violeta:'violetas'};

/* ---------- Piezas para dibujar ---------- */
const dib=k=> /^[pfs]_/.test(k) ? k : 'p_'+k;
/* modo: undefined = según «Dibujos»; 0 = a color siempre; 1 = solo contorno */
function img(els,k,x,y,s,modo){ const e={t:'img', dib:dib(k), x, y, w:s, h:s}; if (modo!==undefined) e.fijo=modo; els.push(e); }
const cabe=(str,s,w,b)=> Math.min(s, s*w/Math.max(.1,measure(str,s,b)));
function txt(els,str,x,y,s,o={}){ els.push({t:'text', x, y, s:o.w?cabe(str,s,o.w,o.b):s, str, a:o.a||'center', b:o.b, c:o.c, ...(o.fijo?{fijo:true}:{})}); }
const caja=(els,x,y,w,h,o={})=>els.push({t:'rect', x, y, w, h, r:o.r===undefined?2.5:o.r, stroke:o.stroke||'#555', lw:o.lw||.4, fill:o.fill});
const linea=(els,x1,y1,x2,y2,w=.4,c='#444',dash)=>els.push({t:'line', x1, y1, x2, y2, w, c, dash:!!dash});
function corte(els,x,y,w,h){ linea(els,x,y,x+w,y,.3,'#555',true); linea(els,x,y+h,x+w,y+h,.3,'#555',true); linea(els,x,y,x,y+h,.3,'#555',true); linea(els,x+w,y,x+w,y+h,.3,'#555',true); }
const marca=(els,cx,cy,r)=>els.push({t:'rect', x:cx-r, y:cy-r, w:2*r, h:2*r, r, stroke:RED, lw:1});
/* Consigna con pictogramas: devuelve el alto que ocupó */
function consigna(els,x,y,w,pics,str){
  const s=sinPic ? [] : pics, T=Math.min(15, w*.11), off=s.length*(T+1.5);
  s.forEach((p,i)=>img(els,p,x+i*(T+1.5),y,T));
  const lines=wrapText(str,13,(w-off-3)*.92), alto=Math.max(s.length?T:0, lines.length*5.6);
  lines.forEach((ln,j)=>els.push({t:'text', x:x+off+(off?2:0), y:y+(alto-lines.length*5.6)/2+4.4+j*5.6, s:13, b:true, str:ln}));
  return alto+5;
}
/* Grilla que entra en w×h: llama a f(i, x, y, lado) */
function grilla(n,cols,x,y,w,h,f,hueco=3,max=60){
  const filas=Math.ceil(n/cols), s=Math.min(max,(w-(cols-1)*hueco)/cols,(h-(filas-1)*hueco)/filas), ox=x+(w-cols*s-(cols-1)*hueco)/2;
  for (let i=0;i<n;i++) f(i, ox+(i%cols)*(s+hueco), y+Math.floor(i/cols)*(s+hueco), s);
  return filas*s+(filas-1)*hueco;
}
/* Tarjeta para recortar: pictograma y palabra */
function tarjeta(els,x,y,w,h,k,label,o={}){
  if (o.marco) caja(els,x,y,w,h,{lw:.6,r:3}); else corte(els,x,y,w,h);
  const th=label?Math.min(8,h*.2):0, s=Math.max(4,Math.min(w-4,h-th-4));
  if (k) img(els,k,x+(w-s)/2,y+2+(h-th-4-s)/2,s,o.modo);
  if (label) txt(els,label,x+w/2,y+h-th*.28,k?12:22,{w:w-3,b:true});
}
const tam=sel=>({chica:4,mediana:3,grande:2})[sel.tam]||3;
const G_TAM={ id:'tam', label:'Tamaño de las tarjetas', type:'single', options:[{v:'chica',t:'Chicas'},{v:'mediana',t:'Medianas'},{v:'grande',t:'Grandes'}], def:'mediana' };
const G_PAL={ id:'palabra', label:'Palabra debajo del dibujo', type:'single', options:[{v:'si',t:'Sí'},{v:'no',t:'No'}], def:'si' };
const uni=(id,label,opts,d)=>({ id, label, type:'single', options:opts.map(([v,t])=>({v,t})), def:d||opts[0][0] });

/* =============== ATENCIÓN =============== */
def('apTachar',{ tema:0, name:'Tachar los iguales', desc:'Buscar y tachar todas las figuras iguales al modelo.',
  groups:[uni('que','Con qué',[['dibujos','Dibujos'],['figuras','Figuras de colores']])],
  gen(sel){ const cols=poco()?4:6, n=cols*(poco()?4:7);
    const base=sel.que==='figuras' ? tomar(FORMAS.flatMap(f=>COLORES.slice(0,4).map(c=>`f_${f}_${c}`)),4) : tomar(COSAS.animales,4);
    const celdas=Array.from({length:n},()=>uno(base.slice(1))); tomar([...celdas.keys()],Math.round(n*.3)).forEach(i=>celdas[i]=base[0]);
    return { m:base[0], celdas, cols, fig:sel.que==='figuras' }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['buscar','tachar'],'Tachá todos los que son iguales al modelo.');
    caja(els,x+w/2-18,cy,36,30,{lw:1}); img(els,d.m,x+w/2-13,cy+2,26,d.fig?0:undefined); cy+=36;
    grilla(d.celdas.length,d.cols,x,cy,w,y+h-cy,(i,px,py,s)=>{ img(els,d.celdas[i],px,py,s,d.fig?0:undefined);
      if (key && d.celdas[i]===d.m){ linea(els,px,py,px+s,py+s,1,RED); linea(els,px+s,py,px,py+s,1,RED); } },4,34); } });

def('apDistinto',{ tema:0, name:'El que es distinto', desc:'En cada fila hay uno diferente: encontrarlo.', groups:[],
  gen(){ const n=poco()?4:7, m=poco()?3:5;
    return { filas:Array.from({length:n},()=>{ const [a,b]=tomar(TODAS,2), f=Array(m).fill(a), k=R(m); f[k]=b; return {f,k}; }) }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','marcar'],'Rodeá el que es distinto en cada fila.'), fh=Math.min(34,(y+h-cy)/d.filas.length);
    d.filas.forEach((r,j)=>{ const py=cy+j*fh, s=Math.min(fh-6,(w-10)/r.f.length-3), paso=w/r.f.length; caja(els,x,py,w,fh-3,{stroke:'#bbb'});
      r.f.forEach((k,i)=>{ const px=x+i*paso+(paso-s)/2; img(els,k,px,py+(fh-3-s)/2,s); if (key && i===r.k) marca(els,px+s/2,py+(fh-3)/2,s*.62); }); }); } });

def('apContar',{ tema:0, name:'Contar cuántos hay', desc:'Contar cuántas veces aparece cada dibujo.', groups:[],
  gen(){ const k=poco()?3:4, cols=poco()?4:6, n=cols*(poco()?3:5), base=tomar(TODAS,k);
    const c=Array.from({length:n},(_,i)=>i<k?base[i]:uno(base)); return { base, c:mez(c), cols }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['mirar','contar','escribir'],'Contá cuántos hay de cada uno y escribí el número.');
    const pie=38; grilla(d.c.length,d.cols,x,cy,w,y+h-cy-pie,(i,px,py,s)=>img(els,d.c[i],px,py,s),3,32);
    const paso=w/d.base.length, py=y+h-pie+4;
    d.base.forEach((k,i)=>{ const cx=x+paso*i+paso/2; img(els,k,cx-9,py,18); caja(els,cx-9,py+20,18,13,{lw:.6});
      if (key) txt(els,String(d.c.filter(z=>z===k).length),cx,py+29,18,{c:RED,b:true}); }); } });

def('apDiferencias',{ tema:0, name:'Buscar las diferencias', desc:'Dos cuadros casi iguales: marcar lo que cambió.', groups:[],
  gen(){ const cols=poco()?3:4, n=cols*3, nd=poco()?3:5, p=tomar(TODAS,n+nd), a=p.slice(0,n), b=[...a], dif=tomar([...a.keys()],nd);
    dif.forEach((i,j)=>b[i]=p[n+j]); return { a, b, dif, cols }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','buscar','marcar'],`Mirá los dos cuadros. Marcá ${d.dif.length} diferencias en el de abajo.`), ph=(y+h-cy-6)/2;
    [d.a,d.b].forEach((l,q)=>{ const py=cy+q*(ph+6); caja(els,x,py,w,ph,{lw:.8});
      grilla(l.length,d.cols,x+4,py+4,w-8,ph-8,(i,px,qy,s)=>{ img(els,l[i],px,qy,s); if (key && q===1 && d.dif.includes(i)) marca(els,px+s/2,qy+s/2,s*.58); },4,36); }); } });

/* Laberinto: se recorre en profundidad, así siempre hay un único camino */
function laberinto(cols,filas){
  const c=Array.from({length:cols*filas},()=>({d:1,b:1})), v=new Set([0]), pila=[0], padre={};
  while (pila.length){ const i=pila[pila.length-1], px=i%cols, py=Math.floor(i/cols);
    const vec=[[px+1,py],[px-1,py],[px,py+1],[px,py-1]].filter(([a,b])=>a>=0&&b>=0&&a<cols&&b<filas&&!v.has(b*cols+a));
    if (!vec.length){ pila.pop(); continue; }
    const [a,b]=uno(vec), j=b*cols+a;
    if (j===i+1 && b===py) c[i].d=0; else if (j===i-1 && b===py) c[j].d=0; else if (b>py) c[i].b=0; else c[j].b=0;
    v.add(j); padre[j]=i; pila.push(j); }
  const camino=[cols*filas-1]; while (camino[0]!==0) camino.unshift(padre[camino[0]]);
  return { c, camino, cols, filas };
}
def('apLaberinto',{ tema:0, name:'Laberintos', desc:'Planificar el camino antes de dibujarlo.',
  groups:[uni('nivel2','Dificultad',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']])],
  gen(sel){ const [c,f]={facil:[5,6],medio:[8,10],dificil:[11,14]}[sel.nivel2]||[5,6];
    const par=uno([['conejo','casa'],['perro','casa'],['abeja','flor'],['auto','escuela'],['mono','banana']]); return { ...laberinto(c,f), par }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','pensar','dibujar'],`Llevá ${nom(d.par[0])==='abeja'?'la':'el'} ${nom(d.par[0])} hasta ${d.par[1]==='banana'?'la banana':d.par[1]==='flor'?'la flor':'la '+d.par[1]}. No cruces las líneas.`);
    const T=20, s=Math.min(w/d.cols,(y+h-cy-2*T-4)/d.filas), ox=x+(w-s*d.cols)/2, oy=cy+T+2;
    img(els,d.par[0],ox,cy,T); img(els,d.par[1],ox+s*d.cols-T,oy+s*d.filas+2,T);
    linea(els,ox+s,oy,ox+s*d.cols,oy,1.1,'#111'); linea(els,ox,oy,ox,oy+s*d.filas,1.1,'#111');
    d.c.forEach((c,i)=>{ const px=ox+(i%d.cols)*s, py=oy+Math.floor(i/d.cols)*s;
      if (c.d) linea(els,px+s,py,px+s,py+s,1.1,'#111');
      if (c.b && i!==d.c.length-1) linea(els,px,py+s,px+s,py+s,1.1,'#111'); });
    if (key){ const p=d.camino.map(i=>[ox+(i%d.cols+.5)*s, oy+(Math.floor(i/d.cols)+.5)*s]); p.forEach((q,i)=>{ if (i) linea(els,p[i-1][0],p[i-1][1],q[0],q[1],1.2,RED); }); } } });

def('apInstrucciones',{ tema:0, name:'Seguir instrucciones', desc:'Escuchar o leer órdenes cortas y cumplirlas.',
  groups:[uni('pasos','Instrucciones',[['1','De un paso'],['2','De dos pasos']])],
  gen(sel){ const f=tomar(FORMAS,poco()?3:5), c=tomar(COLORES,f.length), dos=sel.pasos==='2';
    const ins=f.map((k,i)=>dos ? { t:`Pintá ${EL[k]} de ${c[i]} y después rodea${k==='estrella'?'la':'lo'} con lápiz.`, p:['pintar','marcar'], k, c:c[i] } : { t:`Pintá de ${c[i]} ${EL[k]}.`, p:['pintar'], k, c:c[i] });
    return { f:mez(f), ins:mez(ins), dos }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['escuchar','pintar'],'Seguí las instrucciones, de a una.');
    const s=Math.min(36,w/d.f.length-4), paso=w/d.f.length; caja(els,x,cy,w,s+10,{lw:.8});
    d.f.forEach((f,i)=>{ const px=x+i*paso+(paso-s)/2, z=d.ins.find(q=>q.k===f); img(els,`f_${f}_${key?z.c:'rojo'}`,px,cy+5,s,key?0:1); if (key && d.dos) marca(els,px+s/2,cy+5+s/2,s*.62); });
    cy+=s+18; const fh=Math.min(24,(y+h-cy)/d.ins.length);
    d.ins.forEach((z,i)=>{ const py=cy+i*fh; caja(els,x,py+fh/2-6,9,9,{lw:.6}); z.p.forEach((p,j)=>img(els,p,x+13+j*13,py+fh/2-7.5,12));
      const ox=x+15+z.p.length*13, ls=wrapText(z.t,13,x+w-ox); ls.forEach((ln,j)=>els.push({t:'text', x:ox, y:py+fh/2+1-(ls.length-1)*2.7+j*5.4, s:13, str:ln})); }); } });

/* =============== FUNCIONES EJECUTIVAS =============== */
def('apMenos',{ tema:1, name:'Frenar: todos menos…', desc:'Control inhibitorio: marcar una figura salvo las de un color.', groups:[],
  gen(){ const [f,g,h]=tomar(FORMAS,3), [r,a,b]=tomar(COLORES,3), cols=poco()?4:6, n=cols*(poco()?4:6);
    return { f, r, cols, c:mez(Array.from({length:n},(_,i)=> i%2===0 ? `f_${f}_${i%6===0?r:uno([a,b])}` : `f_${uno([g,h])}_${uno([r,a,b])}`)) }; },
  draw(els,d,x,y,w,h,key){
    const fem=d.f==='estrella', cy=y+consigna(els,x,y,w,['parar','pensar','marcar'],`Rodeá tod${fem?'as':'os'} ${LOS[d.f]}, menos ${fem?'las':'los'} ${(fem?PLF:PL)[d.r]}.`);
    grilla(d.c.length,d.cols,x,cy,w,y+h-cy,(i,px,py,s)=>{ img(els,d.c[i],px,py,s,0); const [,f,c]=d.c[i].split('_'); if (key && f===d.f && c!==d.r) marca(els,px+s/2,py+s/2,s*.58); },5,32); } });

def('apContrario',{ tema:1, name:'Decir lo contrario', desc:'Control inhibitorio: elegir lo opuesto a lo que se ve.',
  groups:[uni('par','Pareja',[['dia','Sol y luna'],['tam','Grande y pequeño'],['ab','Arriba y abajo']])],
  gen(sel){ const p={dia:['sol','luna'],tam:['grande','pequeño'],ab:['arriba','abajo']}[sel.par]||['sol','luna']; return { p, c:Array.from({length:poco()?6:12},()=>R(2)) }; },
  draw(els,d,x,y,w,h,key){
    const [a,b]=d.p, cy=y+consigna(els,x,y,w,['mirar','parar','marcar'],`Si ves «${a}», rodeá «${b}». Si ves «${b}», rodeá «${a}».`);
    const cols=d.c.length>6?3:2, filas=d.c.length/cols, cw=w/cols, ch=(y+h-cy)/filas;
    d.c.forEach((v,i)=>{ const px=x+(i%cols)*cw, py=cy+Math.floor(i/cols)*ch, s=Math.min(cw*.46,ch*.5), m=Math.min(cw*.3,ch*.34);
      caja(els,px+1,py+1,cw-2,ch-2,{stroke:'#bbb'}); img(els,d.p[v],px+(cw-s)/2,py+3,s);
      d.p.forEach((k,j)=>{ const qx=px+cw/2+(j?3:-3-m), qy=py+ch-m-4; img(els,k,qx,qy,m); if (key && j!==v) marca(els,qx+m/2,qy+m/2,m*.6); }); }); } });

def('apColores',{ tema:1, name:'Palabras de colores', desc:'Decir el color de la tinta, no la palabra.', noKey:true, groups:[],
  gen(){ const n=poco()?12:21, cs=COLORES.filter(c=>c!=='amarillo');
    return { cs, c:Array.from({length:n},()=>{ const p=uno(cs); return [p, uno(cs.filter(z=>z!==p))]; }) }; },
  draw(els,d,x,y,w,h){
    let cy=y+consigna(els,x,y,w,['mirar','parar','hablar'],'Decí en voz alta el COLOR de la tinta. No leas la palabra.');
    const paso=w/d.cs.length; d.cs.forEach((c,i)=>{ const cx=x+paso*i+paso/2; img(els,`f_circulo_${c}`,cx-6,cy,12,0); txt(els,c,cx,cy+17,10,{w:paso-2}); }); cy+=26;
    const filas=Math.ceil(d.c.length/3), ch=(y+h-cy)/filas;
    d.c.forEach(([p,t],i)=>{ const px=x+(i%3)*w/3, py=cy+Math.floor(i/3)*ch; caja(els,px+1,py+1,w/3-2,ch-2,{stroke:'#bbb'}); txt(els,p.toUpperCase(),px+w/6,py+ch/2+2.5,20,{c:HEX[t],b:true,w:w/3-8,fijo:true}); }); } });

def('apRegla',{ tema:1, name:'Cambiar la regla', desc:'Flexibilidad: ordenar primero por color y después por forma.', groups:[],
  gen(){ const f=tomar(FORMAS,2), c=tomar(COLORES,2), n=poco()?2:3, l=[]; f.forEach(a=>c.forEach(b=>{ for (let i=0;i<n;i++) l.push(`f_${a}_${b}`); })); return { f, c, l:mez(l) }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['mirar','contar','cambio'],'Contá las figuras. Primero por color y después por forma.');
    cy+=grilla(d.l.length,6,x,cy,w,h*.34,(i,px,py,s)=>img(els,d.l[i],px,py,s,0),3,24)+8;
    const tabla=(tit,claves,icono,cuenta)=>{ txt(els,tit,x,cy+5,13,{a:'left',b:true}); cy+=9; const th=Math.min(34,(y+h-cy)/2.6);
      claves.forEach((k,i)=>{ const px=x+i*(w/2+2); caja(els,px,cy,w/2-2,th,{lw:.7}); img(els,icono(k),px+5,cy+(th-th*.7)/2,th*.7,0); caja(els,px+w/2-30,cy+th/2-9,22,18,{lw:.6});
        if (key) txt(els,String(d.l.filter(z=>cuenta(z,k)).length),px+w/2-19,cy+th/2+3,18,{c:RED,b:true}); }); cy+=th+8; };
    tabla('1. Por color',d.c,c=>`f_circulo_${c}`,(z,c)=>z.endsWith('_'+c));
    tabla('2. Ahora cambiá: por forma',d.f,f=>`f_${f}_${d.c[0]}`,(z,f)=>z.includes('_'+f+'_')); } });

const RUTINAS={
  manos:{ t:'Lavarse las manos', p:[['abrir','Abro la canilla.'],['jabón','Pongo jabón.'],['lavar','Me lavo las manos.'],['secar','Me seco las manos.']] },
  merienda:{ t:'Tomar la merienda', p:[['lavar','Me lavo las manos.'],['sentarse','Me siento.'],['merienda','Como la merienda.'],['guardar','Guardo todo.']] },
  mochila:{ t:'Guardar la mochila', p:[['cuaderno','Guardo el cuaderno.'],['cartuchera','Guardo la cartuchera.'],['cerrar','Cierro la mochila.'],['colgar','Cuelgo la mochila.']] },
  dientes:{ t:'Lavarse los dientes', p:[['pasta','Pongo pasta.'],['cepillarse','Me cepillo.'],['agua_vaso','Me enjuago.'],['secar','Me seco.']] },
  baño:{ t:'Ir al baño', p:[['ayuda','Pido permiso.'],['baño','Voy al baño.'],['lavar','Me lavo las manos.'],['sentarse','Vuelvo a mi lugar.']] },
  salida:{ t:'Irse de la escuela', p:[['guardar','Guardo mis cosas.'],['campera','Me pongo la campera.'],['mochila','Agarro la mochila.'],['saludar','Saludo.']] },
};
const G_RUT=uni('rutina','Tarea',Object.entries(RUTINAS).map(([k,r])=>[k,r.t]));
def('apPasos',{ tema:1, name:'Ordenar los pasos', desc:'Planificación: poner en orden los pasos de una tarea.', groups:[G_RUT],
  gen(sel){ const r=RUTINAS[sel.rutina]||RUTINAS.manos; let o=mez([0,1,2,3]); if (o.join()==='0,1,2,3') o.reverse(); return { r, o }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','pensar','ordenar'],`${d.r.t}: escribí 1, 2, 3 y 4 en orden. También podés recortar y pegar.`), cw=w/2-3, ch=(y+h-cy-6)/2;
    d.o.forEach((k,i)=>{ const px=x+(i%2)*(cw+6), py=cy+Math.floor(i/2)*(ch+6); tarjeta(els,px,py,cw,ch,d.r.p[k][0],d.r.p[k][1]); caja(els,px+3,py+3,13,13,{lw:.8});
      if (key) txt(els,String(k+1),px+9.5,py+12,18,{c:RED,b:true}); }); } });

def('apTamano',{ tema:1, name:'Del más chico al más grande', desc:'Organización: ordenar por tamaño.', groups:[],
  gen(){ return { f:Array.from({length:poco()?2:3},()=>{ const k=uno(TODAS); let o=mez([0,1,2,3]); if (o.join()==='0,1,2,3') o.reverse(); return {k,o}; }) }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','ordenar','escribir'],'Numerá del 1 (el más chico) al 4 (el más grande).'), fh=Math.min(70,(y+h-cy)/d.f.length);
    d.f.forEach((r,j)=>{ const py=cy+j*fh, cw=w/4, max=Math.min(cw-4,fh-22); caja(els,x,py,w,fh-4,{stroke:'#bbb'});
      r.o.forEach((t,i)=>{ const s=max*(.4+.2*t), cx=x+cw*i+cw/2; img(els,r.k,cx-s/2,py+2+max-s,s); caja(els,cx-6,py+fh-18,12,11,{lw:.6}); if (key) txt(els,String(t+1),cx,py+fh-10,15,{c:RED,b:true}); }); }); } });

def('apMochila',{ tema:1, name:'Armar la mochila', desc:'Organización: elegir lo necesario según el horario.', groups:[],
  gen(){ const M={ matemática:['cuaderno','cartuchera','regla'], lectura:['libro','cuaderno','cartuchera'], educación_física:['agua','buzo'], plástica:['tijera','pegamento','cartuchera'] };
    const hoy=tomar(Object.keys(M),2), si=[...new Set(hoy.flatMap(k=>M[k]))], no=tomar(['televisión','almorzar','globo','teléfono','cama','plato'].filter(z=>z!=='almorzar'),9-Math.min(si.length,6));
    return { hoy, si, o:mez([...si,...no]) }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['mirar','pensar','marcar'],'Mirá lo que toca hoy y rodeá lo que va en la mochila.');
    d.hoy.forEach((k,i)=>tarjeta(els,x+w/2-46+i*48,cy,44,40,k,nom(k),{marco:1})); cy+=48;
    grilla(d.o.length,3,x,cy,w,y+h-cy,(i,px,py,s)=>{ tarjeta(els,px,py,s,s,d.o[i],nom(d.o[i]),{marco:1}); if (key && d.si.includes(d.o[i])) marca(els,px+s/2,py+s/2,s*.5); },4,52); } });

def('apSemana',{ tema:1, name:'Planificar la semana', desc:'Calendario semanal con dibujos para recortar y pegar.', noKey:true, limpia:true, groups:[],
  gen(){ return {}; },
  draw(els,d,x,y,w,h){
    let cy=y+consigna(els,x,y,w,['recortar','pensar','pegar'],'Recortá los dibujos y pegalos en el día que corresponde.');
    const dias=['Lunes','Martes','Miércoles','Jueves','Viernes'], cw=w/5, th=h*.52;
    dias.forEach((n,i)=>{ caja(els,x+i*cw,cy,cw,th,{r:0,lw:.6}); caja(els,x+i*cw,cy,cw,11,{r:0,fill:'#e8eefc'}); txt(els,n,x+i*cw+cw/2,cy+7.5,12,{b:true,w:cw-3}); });
    cy+=th+6; const it=L('educación_física música plástica inglés lectura matemática computadora recreo merienda jugar'), s=Math.min(cw-2,(y+h-cy)/2-2);
    it.forEach((k,i)=>tarjeta(els,x+(i%5)*cw+1,cy+Math.floor(i/5)*(s+2),cw-2,s,k,nom(k))); } });

const SITUACIONES=[
  ['Me olvidé la merienda.','merienda',[['hablar','Le aviso a la maestra'],['compartir','Comparto con alguien'],['llorar','Lloro sin decir nada']]],
  ['No tengo lápiz.','lápiz',[['ayuda','Pido uno prestado'],['esperar','Me quedo sin hacer nada'],['buscar','Busco en mi mochila']]],
  ['No entiendo la tarea.','problema',[['preguntar','Pregunto'],['mirar','Miro el ejemplo'],['gritar','Grito']]],
  ['Llueve y no hay recreo afuera.','lluvia',[['jugar','Juego adentro'],['gritar','Me enojo y grito'],['dibujar','Dibujo']]],
  ['Alguien está usando lo que quiero.','turno',[['esperar','Espero mi turno'],['preguntar','Pregunto si me lo presta'],['gritar','Se lo saco']]],
  ['Se rompió la punta del lápiz.','lápiz',[['buscar','Busco el sacapuntas'],['ayuda','Pido ayuda'],['llorar','Me pongo a llorar']]],
];
const USOS=['vaso','mochila','caja','cuchara','paraguas','media'];
def('apSituaciones',{ tema:1, name:'Resolver situaciones', desc:'Qué puedo hacer, plan B y distintos usos de un objeto.', noKey:true,
  groups:[uni('modo','Actividad',[['que','¿Qué puedo hacer?'],['planb','Plan A y plan B'],['usos','Dos usos para un objeto']])],
  gen(sel){ if (sel.modo==='usos') return { m:'usos', l:tomar(['vaso','mochila','libro','cuchara','paraguas','medias'],3) };
    return { m:sel.modo, l:tomar(SITUACIONES,sel.modo==='planb'?2:(poco()?2:3)) }; },
  draw(els,d,x,y,w,h){
    const cons=d.m==='usos'?'Dibujá dos formas distintas de usar cada cosa.':d.m==='planb'?'Elegí tu plan A y, por si no resulta, tu plan B.':'Mirá cada situación y rodeá lo que podés hacer.';
    const cy=y+consigna(els,x,y,w,['pensar',d.m==='usos'?'dibujar':'marcar'],cons), ch=(y+h-cy)/d.l.length;
    d.l.forEach((s,i)=>{ const py=cy+i*ch; caja(els,x,py+1,w,ch-4,{lw:.6});
      if (d.m==='usos'){ img(els,s,x+4,py+5,Math.min(30,ch-28)); txt(els,nom(s),x+19,py+ch-10,12,{b:true});
        [0,1].forEach(j=>{ const bx=x+38+j*(w-42)/2; caja(els,bx,py+6,(w-42)/2-4,ch-14,{stroke:'#999'}); txt(els,j?'Otro uso':'Un uso',bx+3,py+12,10,{a:'left'}); }); return; }
      img(els,s[1],x+4,py+4,16); txt(els,s[0],x+24,py+14,13,{a:'left',b:true,w:w-28});
      const cw=(w-8)/3, s2=Math.min(cw-12,ch-(d.m==='planb'?48:38));
      s[2].forEach(([k,t],j)=>{ const bx=x+4+j*cw; img(els,k,bx+(cw-s2)/2,py+22,s2); txt(els,t,bx+cw/2,py+27+s2,11,{w:cw-3}); if (d.m==='planb'){ ['A','B'].forEach((q,z)=>{ const qx=bx+cw/2-10+z*12; caja(els,qx,py+30+s2,8,8,{lw:.6}); txt(els,q,qx+4,py+36+s2,10); }); } }); }); } });

def('apNecesito',{ tema:1, name:'¿Qué necesito?', desc:'Lista para revisar antes de empezar una tarea.', noKey:true, limpia:true,
  groups:[uni('tarea','Para qué',[['escribir','Para escribir'],['pintar','Para pintar'],['recortar','Para recortar y pegar'],['merienda','Para la merienda']])],
  gen(sel){ return { t:sel.tarea, l:{escribir:['cuaderno','lápiz','goma','silla','mesa'],pintar:['cartuchera','lápiz','cuaderno','mesa'],recortar:['tijera','pegamento','cuaderno','mesa'],merienda:['lavar','vaso','merienda','mesa']}[sel.tarea]||['cuaderno','lápiz'] }; },
  draw(els,d,x,y,w,h){
    const cy=y+consigna(els,x,y,w,['mirar','buscar','marcar'],'¿Tengo todo? Marcá cada cosa cuando la tengas.'), fh=Math.min(36,(y+h-cy)/(d.l.length+1));
    d.l.concat([d.t]).forEach((k,i)=>{ const py=cy+i*fh, fin=i===d.l.length; caja(els,x,py,w,fh-3,{lw:fin?1:.5}); img(els,k,x+4,py+2,fh-7);
      txt(els,fin?'¡Estoy listo! Empiezo.':nom(k),x+fh+6,py+fh/2+2,18,{a:'left',b:true,w:w-fh-30}); caja(els,x+w-18,py+fh/2-8,13,13,{lw:.8}); }); } });

/* =============== MEMORIA Y RAZONAMIENTO =============== */
def('apMemoria',{ tema:2, name:'Mirar, tapar y dibujar', desc:'Memoria de trabajo: recordar lo que había.', noKey:true, groups:[],
  gen(){ return { l:tomar(TODAS,poco()?4:6) }; },
  draw(els,d,x,y,w,h){
    let cy=y+consigna(els,x,y,w,['mirar','pensar','dibujar'],'Mirá un minuto. Doblá la hoja por la línea y dibujá lo que recuerdes.');
    const cols=d.l.length>4?3:2, mitad=(y+h-cy-14)/2;
    grilla(d.l.length,cols,x,cy,w,mitad,(i,px,py,s)=>{ caja(els,px,py,s,s); img(els,d.l[i],px+3,py+3,s-6); },5,52); cy+=mitad+7;
    linea(els,x,cy,x+w,cy,.5,'#333',true); txt(els,'doblar acá',x+w/2,cy-1.5,9,{c:'#555'}); cy+=7;
    grilla(d.l.length,cols,x,cy,w,y+h-cy,(i,px,py,s)=>caja(els,px,py,s,s),5,52); } });

def('apCompras',{ tema:2, name:'La lista de compras', desc:'Escuchar una lista y marcar de memoria.', groups:[],
  gen(){ const p=tomar(COSAS.comida.concat(['agua','jabón','cepillo','pasta']),9); return { pedir:p.slice(0,poco()?3:4), o:mez(p) }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['escuchar','pensar','marcar'],'Escuchá la lista. Después rodeá lo que te pidieron.');
    if (key){ txt(els,'Leer en voz alta: '+d.pedir.map(nom).join(', ')+'.',x+w/2,cy+5,13,{b:true,c:RED,w}); cy+=12; }
    grilla(d.o.length,3,x,cy,w,y+h-cy,(i,px,py,s)=>{ tarjeta(els,px,py,s,s,d.o[i],nom(d.o[i]),{marco:1}); if (key && d.pedir.includes(d.o[i])) marca(els,px+s/2,py+s/2,s*.5); },5,56); } });

def('apSeries',{ tema:2, name:'Series de colores y formas', desc:'Descubrir qué sigue, también cuando cambia la regla.',
  groups:[uni('regla','Regla',[['simple','Siempre igual'],['cambia','Cambia de un renglón a otro']])],
  gen(sel){ const n=poco()?3:5;
    return { f:Array.from({length:n},(_,j)=>{ const [a,b,c]=tomar(FORMAS,3), [k,m]=tomar(COLORES,2);
      const tipo=sel.regla==='cambia' ? ['ab','aab','abc','abb'][j%4] : 'ab';
      const u={ab:[`f_${a}_${k}`,`f_${b}_${m}`],aab:[`f_${a}_${k}`,`f_${a}_${k}`,`f_${b}_${m}`],abb:[`f_${a}_${k}`,`f_${b}_${m}`,`f_${b}_${m}`],abc:[`f_${a}_${k}`,`f_${b}_${m}`,`f_${c}_${k}`]}[tipo];
      const s=Array.from({length:7},(_,i)=>u[i%u.length]), sig=u[7%u.length], op=mez([sig,...tomar([...new Set([...u,`f_${a}_${m}`,`f_${c}_${m}`])].filter(z=>z!==sig),2)]); return { s, sig, op }; }) }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','pensar','marcar'],'¿Qué sigue? Rodeá la figura que va en el cuadro.'), fh=Math.min(48,(y+h-cy)/d.f.length);
    d.f.forEach((r,j)=>{ const py=cy+j*fh, s=Math.min((w-4)/8-2,fh*.42), paso=w/8; caja(els,x,py,w,fh-3,{stroke:'#bbb'});
      r.s.forEach((k,i)=>img(els,k,x+i*paso+(paso-s)/2,py+3,s,0)); caja(els,x+7*paso+(paso-s)/2,py+3,s,s,{lw:.9}); if (key) img(els,r.sig,x+7*paso+(paso-s)/2,py+3,s,0);
      const t=Math.min(s,fh-s-12); r.op.forEach((k,i)=>{ const px=x+w/2+(i-1)*(t+10)-t/2; img(els,k,px,py+fh-t-7,t,0); if (key && k===r.sig) marca(els,px+t/2,py+fh-t/2-7,t*.68); }); }); } });

def('apClasificar',{ tema:2, name:'Clasificar, recortar y pegar', desc:'Separar en dos grupos.',
  groups:[uni('par','Grupos',[['animales-comida','Animales y comida'],['ropa-útiles','Ropa y útiles'],['animales-transportes','Animales y transportes'],['comida-ropa','Comida y ropa']])],
  gen(sel){ const [a,b]=(sel.par||'animales-comida').split('-'), n=poco()?3:4; return { a, b, A:tomar(COSAS[a],n), B:tomar(COSAS[b],n) }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['recortar','ordenar','pegar'],'Recortá los dibujos y pegá cada uno en su grupo.');
    const cw=w/2-3, th=h*.56, n=d.A.length;
    [[d.a,d.A],[d.b,d.B]].forEach(([g,l],i)=>{ const px=x+i*(cw+6); caja(els,px,cy,cw,th,{lw:.9}); img(els,l[0]&&{animales:'perro',comida:'merienda',ropa:'ropa',útiles:'cartuchera',transportes:'auto'}[g],px+4,cy+3,16); txt(els,g,px+22,cy+14,16,{a:'left',b:true,w:cw-24});
      if (key) grilla(n,2,px+3,cy+22,cw-6,th-25,(j,qx,qy,s)=>img(els,l[j],qx,qy,s),3,34); });
    cy+=th+7; if (!key){ const t=mez([...d.A,...d.B]); grilla(t.length,n,x,cy,w,y+h-cy,(i,px,py,s)=>tarjeta(els,px,py,s,s,t[i],nom(t[i])),0,44); } } });

def('apFalta',{ tema:2, name:'Qué falta y qué sobra', desc:'Encontrar el que no corresponde o el que falta.',
  groups:[uni('modo','Actividad',[['sobra','El que no corresponde'],['falta','El que falta']])],
  gen(sel){ const n=poco()?3:5, gs=Object.keys(COSAS);
    return { m:sel.modo, f:Array.from({length:n},()=>{ const [g,o]=tomar(gs,2);
      if (sel.modo==='falta'){ const l=tomar(COSAS[g],4), k=R(4); return { l, v:mez(l.filter((_,i)=>i!==k)), r:l[k], op:mez([l[k],...tomar(COSAS[o],2)]) }; }
      const l=mez([...tomar(COSAS[g],3),uno(COSAS[o])]); return { l, r:l.find(z=>COSAS[o].includes(z)) }; }) }; },
  draw(els,d,x,y,w,h,key){
    const falta=d.m==='falta', cy=y+consigna(els,x,y,w,['mirar','pensar','marcar'],falta?'Mirá las dos filas. Rodeá, a la derecha, el que falta abajo.':'Rodeá el que no va con los demás.'), fh=Math.min(falta?52:44,(y+h-cy)/d.f.length);
    d.f.forEach((r,j)=>{ const py=cy+j*fh; caja(els,x,py,w,fh-3,{stroke:'#bbb'});
      if (!falta){ const paso=w/4, s=Math.min(paso-8,fh-9); r.l.forEach((k,i)=>{ const px=x+i*paso+(paso-s)/2; img(els,k,px,py+3,s); if (key && k===r.r) marca(els,px+s/2,py+3+s/2,s*.6); }); return; }
      const s=Math.min(w*.62/4-4,fh/2-5);
      r.l.forEach((k,i)=>img(els,k,x+3+i*(s+3),py+2,s)); r.v.forEach((k,i)=>img(els,k,x+3+i*(s+3),py+fh-s-6,s));
      linea(els,x+w*.62,py+3,x+w*.62,py+fh-6,.5,'#999'); const t=Math.min(w*.38/3-4,fh-14);
      r.op.forEach((k,i)=>{ const px=x+w*.62+3+i*(t+3); img(els,k,px,py+(fh-3-t)/2,t); if (key && k===r.r) marca(els,px+t/2,py+(fh-3)/2,t*.6); }); }); } });

def('apSudoku',{ tema:2, name:'Sudoku de dibujos', desc:'Razonamiento: sin repetir en fila, columna ni cuadro.',
  groups:[uni('nivel2','Dificultad',[['facil','Fácil'],['medio','Medio']])],
  gen(sel){ const s=tomar(COSAS.animales,4), base=[0,1,2,3,2,3,0,1,1,0,3,2,3,2,1,0], p=mez([0,1,2,3]), cambia=Math.random()<.5;
    const g=base.map((_,i)=>{ const r=Math.floor(i/4), c=i%4; return p[base[cambia?c*4+r:r*4+c]]; });
    return { s, g, h:tomar([...g.keys()], sel.nivel2==='medio'?9:5) }; },
  draw(els,d,x,y,w,h,key){
    let cy=y+consigna(els,x,y,w,['mirar','pensar','pegar'],'En cada fila, columna y cuadro va un animal de cada uno. Dibujalos o recortalos.');
    const L2=Math.min(w,h*.62), c=L2/4, ox=x+(w-L2)/2;
    d.g.forEach((v,i)=>{ const px=ox+(i%4)*c, py=cy+Math.floor(i/4)*c; caja(els,px,py,c,c,{r:0,stroke:'#888'}); const hueco=d.h.includes(i);
      if (!hueco || key){ img(els,d.s[v],px+3,py+3,c-6); if (hueco) marca(els,px+c/2,py+c/2,c*.46); } });
    [0,2,4].forEach(k=>{ linea(els,ox+k*c,cy,ox+k*c,cy+L2,1.4,'#111'); linea(els,ox,cy+k*c,ox+L2,cy+k*c,1.4,'#111'); });
    cy+=L2+8; const faltan=d.h.map(i=>d.g[i]), s=Math.min((w)/Math.max(5,faltan.length),y+h-cy);
    if (!key) faltan.forEach((v,i)=>{ const px=x+(i%Math.ceil(w/s))*s; tarjeta(els,px,cy+Math.floor(i/Math.floor(w/s))*s,s,s,d.s[v],''); }); } });

const ADIVINANZAS=[['Tiene bigotes y hace miau.','gato'],['Vuela y hace miel.','abeja'],['Es grande y tiene trompa.','elefante'],['Camina lento y lleva su casa.','tortuga'],
  ['Da leche y hace muuu.','vaca'],['Sirve para cortar papel.','tijera'],['Lo usás cuando llueve.','paraguas'],['Tiene dos ruedas y pedales.','bicicleta'],
  ['Es amarilla y la come el mono.','banana'],['Sale de noche en el cielo.','luna'],['Vuela muy alto y lleva personas.','avión'],['Sirve para abrir la puerta.','llave'],['Ladra y mueve la cola.','perro'],['Salta y dice croac.','rana']];
def('apAdivinanzas',{ tema:2, name:'Adivinanzas con pistas', desc:'Escuchar la pista y elegir el dibujo.', groups:[],
  gen(){ return { l:tomar(ADIVINANZAS,poco()?3:5).map(([t,r])=>({ t, r, op:mez([r,...tomar(ADIVINANZAS.map(a=>a[1]).filter(z=>z!==r),2)]) })) }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['escuchar','pensar','marcar'],'Leé o escuchá la pista y rodeá la respuesta.'), fh=Math.min(50,(y+h-cy)/d.l.length);
    d.l.forEach((a,j)=>{ const py=cy+j*fh; caja(els,x,py,w,fh-3,{stroke:'#bbb'}); txt(els,`${j+1}. ${a.t}`,x+4,py+8,14,{a:'left',b:true,w:w-8});
      const s=Math.min(fh-17,w/3-10); a.op.forEach((k,i)=>{ const px=x+i*w/3+(w/3-s)/2; img(els,k,px,py+11,s); if (key && k===a.r) marca(els,px+s/2,py+11+s/2,s*.6); }); }); } });

/* =============== MOTRICIDAD Y PERCEPCIÓN =============== */
def('apCaminos',{ tema:3, name:'Repasar caminos', desc:'Seguir líneas punteadas con el lápiz.', noKey:true,
  groups:[uni('forma','Líneas',[['rectas','Rectas'],['zigzag','Zigzag'],['curvas','Curvas'],['mezcla','Mezcladas']])],
  gen(sel){ const n=poco()?3:5, pares=tomar([['abeja','flor'],['perro','casa'],['auto','escuela'],['mono','banana'],['barco','estrella'],['niño','pelota'],['conejo','manzana']],n);
    return { l:pares.map((p,i)=>({ p, f:sel.forma==='mezcla'?['rectas','zigzag','curvas'][i%3]:sel.forma })) }; },
  draw(els,d,x,y,w,h){
    const cy=y+consigna(els,x,y,w,['mirar','dibujar'],'Repasá cada camino sin levantar el lápiz.'), fh=Math.min(46,(y+h-cy)/d.l.length);
    d.l.forEach((r,j)=>{ const py=cy+j*fh, s=Math.min(26,fh-8), a=x+s+4, b=x+w-s-4, m=py+s/2+2, amp=Math.min(11,fh*.26);
      img(els,r.p[0],x,py+2,s); img(els,r.p[1],x+w-s,py+2,s);
      const pts=[]; const N=r.f==='zigzag'?8:60; for (let i=0;i<=N;i++){ const t=i/N, px=a+(b-a)*t; pts.push([px, r.f==='rectas'?m : r.f==='zigzag' ? m+(i===0||i===N?0:(i%2?-amp:amp)) : m+Math.sin(t*Math.PI*4)*amp]); }
      pts.forEach((q,i)=>{ if (!i) return; const o=pts[i-1], largo=Math.hypot(q[0]-o[0],q[1]-o[1]), k=Math.max(1,Math.round(largo/4)); for (let z=0;z<k;z++) linea(els,o[0]+(q[0]-o[0])*z/k,o[1]+(q[1]-o[1])*z/k,o[0]+(q[0]-o[0])*(z+.55)/k,o[1]+(q[1]-o[1])*(z+.55)/k,.9,'#666'); }); }); } });

def('apCopiar',{ tema:3, name:'Copiar en la cuadrícula', desc:'Mirar un dibujo de líneas y copiarlo punto por punto.', noKey:true,
  groups:[uni('nivel2','Dificultad',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']])],
  gen(sel){ const [n,l]={facil:[4,4],medio:[5,7],dificil:[6,11]}[sel.nivel2]||[4,4];
    const fig=()=>{ const p=[[R(n),R(n)]]; while (p.length<=l){ const [a,b]=p[p.length-1], v=[[a+1,b],[a-1,b],[a,b+1],[a,b-1],[a+1,b+1],[a-1,b-1],[a+1,b-1]].filter(([c,d])=>c>=0&&d>=0&&c<n&&d<n&&!p.some(q=>q[0]===c&&q[1]===d)); if (!v.length){ p.length=1; p[0]=[R(n),R(n)]; continue; } p.push(uno(v)); } return p; };
    return { n, f:[fig(),fig()] }; },
  draw(els,d,x,y,w,h){
    let cy=y+consigna(els,x,y,w,['mirar','copiar'],'Copiá cada dibujo en los puntos de la derecha.'); const fh=(y+h-cy)/2, l=Math.min(w/2-10,fh-8);
    d.f.forEach((p,j)=>{ const py=cy+j*fh; [0,1].forEach(lado=>{ const ox=x+lado*(w/2)+(w/2-l)/2, c=l/(d.n-1), m=5;
      caja(els,ox-m,py,l+2*m,l+2*m,{lw:lado?.4:.9});
      for (let a=0;a<d.n;a++) for (let b=0;b<d.n;b++) els.push({t:'rect', x:ox+a*c-1, y:py+m+b*c-1, w:2, h:2, r:1, fill:'#111111'});
      if (!lado) p.forEach((q,i)=>{ if (i) linea(els,ox+p[i-1][0]*c,py+m+p[i-1][1]*c,ox+q[0]*c,py+m+q[1]*c,1.3,'#111'); }); }); }); } });

const PUNTOS={
  casa:[[50,8],[92,45],[82,45],[82,92],[60,92],[60,66],[40,66],[40,92],[18,92],[18,45],[8,45]],
  estrella:[[50,5],[61,37],[95,38],[68,58],[78,91],[50,72],[22,91],[32,58],[5,38],[39,37]],
  pez:[[8,50],[26,32],[48,24],[68,32],[78,44],[94,26],[90,50],[94,74],[78,56],[68,68],[48,76],[26,68]],
  barco:[[50,6],[84,56],[54,56],[54,64],[94,64],[78,90],[22,90],[6,64],[46,64],[46,56],[16,56]],
  cohete:[[50,4],[66,26],[66,62],[84,84],[66,80],[62,94],[50,84],[38,94],[34,80],[16,84],[34,62],[34,26]],
};
def('apPuntos',{ tema:3, name:'Unir los puntos', desc:'Unir en orden y descubrir el dibujo.', groups:[uni('fig','Dibujo',[['casa','Casa'],['estrella','Estrella'],['pez','Pez'],['barco','Barco'],['cohete','Cohete']])],
  gen(sel){ return { p:PUNTOS[sel.fig]||PUNTOS.casa }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['contar','unir'],`Uní los puntos del 1 al ${d.p.length}, en orden. Cerrá el dibujo.`), l=Math.min(w,y+h-cy)-6, ox=x+(w-l)/2;
    const q=d.p.map(([a,b])=>[ox+a*l/100, cy+b*l/100]);
    q.forEach(([a,b],i)=>{ els.push({t:'rect', x:a-1.2, y:b-1.2, w:2.4, h:2.4, r:1.2, fill:'#111111'}); const dx=d.p[i][0]-50, dy=d.p[i][1]-52, m=Math.hypot(dx,dy)||1; txt(els,String(i+1),a+dx/m*6,b+dy/m*6+2,13,{b:true}); });
    if (key) q.forEach((p,i)=>{ const s=q[(i+1)%q.length]; linea(els,p[0],p[1],s[0],s[1],1,RED); }); } });

const SOMBRAS=L('perro gato elefante conejo pato vaca mariposa árbol tijera llave bicicleta paraguas caballo tortuga pájaro pez');
def('apSombra',{ tema:3, name:'Figura y sombra', desc:'Unir cada dibujo con su sombra.', groups:[],
  gen(){ const l=tomar(SOMBRAS,poco()?3:5); let o=mez([...l.keys()]); if (o.every((v,i)=>v===i)) o.reverse(); return { l, o }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','unir'],'Uní cada dibujo con su sombra.'), fh=Math.min(52,(y+h-cy)/d.l.length), s=fh-7;
    d.l.forEach((k,i)=>{ img(els,k,x+8,cy+i*fh,s); els.push({t:'rect', x:x+14+s, y:cy+i*fh+s/2-1.5, w:3, h:3, r:1.5, fill:'#111111'}); });
    d.o.forEach((v,i)=>{ img(els,'s_'+d.l[v],x+w-8-s,cy+i*fh,s); els.push({t:'rect', x:x+w-17-s, y:cy+i*fh+s/2-1.5, w:3, h:3, r:1.5, fill:'#111111'});
      if (key) linea(els,x+15.5+s,cy+v*fh+s/2,x+w-15.5-s,cy+i*fh+s/2,.9,RED); }); } });

/* =============== LENGUAJE Y COMUNICACIÓN =============== */
function unir(els,d,x,y,w,h,key,cy){
  const fh=Math.min(48,(y+h-cy)/d.a.length), s=fh-6;
  d.a.forEach((p,i)=>{ tarjeta(els,x,cy+i*fh,s+22,s,p[0],p[1]||'',{marco:1}); els.push({t:'rect', x:x+s+25, y:cy+i*fh+s/2-1.5, w:3, h:3, r:1.5, fill:'#111111'}); });
  d.o.forEach((v,i)=>{ const p=d.a[v], bx=x+w-s-22; tarjeta(els,bx,cy+i*fh,s+22,s,p[2]||'',p[3]||'',{marco:1}); els.push({t:'rect', x:bx-6, y:cy+i*fh+s/2-1.5, w:3, h:3, r:1.5, fill:'#111111'});
    if (key) linea(els,x+s+26.5,cy+v*fh+s/2,bx-4.5,cy+i*fh+s/2,.9,RED); });
}
const desorden=n=>{ let o=mez([...Array(n).keys()]); if (o.every((v,i)=>v===i)) o.reverse(); return o; };
const ACCIONES=L('leer escribir pintar recortar pegar dibujar comer beber dormir correr saltar caminar cantar bailar nadar llorar abrazar jugar escuchar mirar');
const CON_QUE=[['leer','libro'],['escribir','lápiz'],['recortar','tijera'],['dormir','cama'],['beber','vaso'],['comer','manzana'],['cepillarse','cepillo'],['jugar','pelota']];
def('apAcciones',{ tema:4, name:'Acciones: dibujo y palabra', desc:'Unir cada acción con su nombre.', groups:[],
  gen(){ if (OPT.grado<0){ const l=tomar(CON_QUE,poco()?3:5); return { q:1, a:l.map(([a,b])=>[a,'',b,'']), o:desorden(l.length) }; }   // en Inicial, sin palabras: la acción con lo que se usa
    const l=tomar(ACCIONES,poco()?3:5); return { a:l.map(k=>[k,'','',k]), o:desorden(l.length) }; },
  draw(els,d,x,y,w,h,key){ unir(els,d,x,y,w,h,key,d.q ? y+consigna(els,x,y,w,['mirar','unir'],'¿Qué usan para hacer eso? Unilos.') : y+consigna(els,x,y,w,['mirar','leer','unir'],'Uní cada dibujo con lo que están haciendo.')); } });

const OPUESTOS=[['grande','pequeño'],['arriba','abajo'],['dentro','fuera'],['día','noche'],['limpio','sucio'],['lleno','vacío'],['abierto','cerrado'],['alto','bajo'],['rápido','lento'],['frío','calor'],['cerca','lejos'],['delante','detrás']];
def('apContrarios',{ tema:4, name:'Contrarios', desc:'Unir cada dibujo con su contrario.', groups:[],
  gen(){ const l=tomar(OPUESTOS,poco()?3:5); return { a:l.map(([a,b])=>[a,a,b,b]), o:desorden(l.length) }; },
  draw(els,d,x,y,w,h,key){ unir(els,d,x,y,w,h,key,y+consigna(els,x,y,w,['mirar','pensar','unir'],'Uní cada uno con su contrario.')); } });

def('apFrases',{ tema:4, name:'Armar frases con dibujos', desc:'Quién, qué hace y dónde.', noKey:true, groups:[],
  gen(){ const q=tomar([['niño','El niño'],['niña','La niña'],['mamá','La mamá'],['maestra','La maestra'],['abuela','La abuela']],4), h=tomar([['leer','lee'],['comer','come'],['dormir','duerme'],['cantar','canta'],['bailar','baila'],['dibujar','dibuja']],4), d=tomar([['casa','en la casa'],['escuela','en la escuela'],['cama','en la cama'],['silla','en la silla'],['árbol','cerca del árbol']],4);
    return { f:q.slice(0,poco()?2:4).map((z,i)=>[z,h[i],d[i]]) }; },
  draw(els,d,x,y,w,h){
    const cy=y+consigna(els,x,y,w,['mirar','hablar','escribir'],OPT.grado<0?'Mirá los dibujos y decí la frase. Una persona adulta la escribe.':'Mirá los dibujos, decí la frase y escribila.'), fh=Math.min(62,(y+h-cy)/d.f.length);
    d.f.forEach((r,j)=>{ const py=cy+j*fh, cw=w/3, s=Math.min(fh-30,cw-10); caja(els,x,py,w,fh-4,{stroke:'#999'});
      r.forEach(([k,t],i)=>{ const cx=x+cw*i+cw/2; txt(els,['¿Quién?','¿Qué hace?','¿Dónde?'][i],cx,py+5,10,{c:'#444'}); img(els,k,cx-s/2,py+7,s); txt(els,t,cx,py+s+12,12,{b:true,w:cw-4}); });
      linea(els,x+5,py+fh-9,x+w-5,py+fh-9,.4,'#555'); }); } });

def('apEspacio',{ tema:4, name:'Arriba, abajo, adentro, afuera', desc:'Nociones espaciales con dibujos.', groups:[],
  gen(){ const P=['arriba','abajo','adentro','afuera']; return { l:mez(poco()?P:P.concat(P.slice(0,2))).map(p=>({ p, k:uno(['gato','perro','pelota','conejo','manzana']) })) }; },
  draw(els,d,x,y,w,h,key){
    const cy=y+consigna(els,x,y,w,['mirar','pensar','marcar'],OPT.grado<0?'¿Está arriba, abajo, adentro o afuera de la caja? Decilo y rodeá el dibujo.':'¿Dónde está con respecto a la caja? Rodeá la palabra.'), cols=2, filas=Math.ceil(d.l.length/cols), cw=w/2, ch=(y+h-cy)/filas;
    d.l.forEach((r,i)=>{ const px=x+(i%2)*cw, py=cy+Math.floor(i/2)*ch; caja(els,px+1,py+1,cw-2,ch-3,{stroke:'#bbb'});
      const B=Math.min(cw*.38,(ch-18)/2.7), s=B*.7, bx=px+cw/2-B/2, by=py+4+B*.95;
      caja(els,bx,by,B,B,{r:0,lw:1.2});
      const pos={arriba:[bx+(B-s)/2,by-s-1],abajo:[bx+(B-s)/2,by+B+1],adentro:[bx+(B-s)/2,by+(B-s)/2],afuera:[bx+B+3,by+(B-s)]}[r.p];
      img(els,r.k,pos[0],pos[1],s);
      ['arriba','abajo','adentro','afuera'].forEach((t,j)=>{ const qx=px+cw/8+j*cw/4; if (OPT.grado<0){ const z=10, m=4.4, u=qx-z/2+1, v=py+ch-z-5; caja(els,u+(z-m)/2-1.5,v+(z-m)/2,m,m,{r:0,lw:.7}); const [a,b]={arriba:[z/2-1.5,.9],abajo:[z/2-1.5,z-.9],adentro:[z/2-1.5,z/2],afuera:[z-.2,z/2]}[t]; els.push({t:'rect', x:u+a-1.1, y:v+b-1.1, w:2.2, h:2.2, r:1.1, fill:'#111111'}); if (key && t===r.p) caja(els,qx-cw/8+1,v-2,cw/4-2,z+4,{stroke:RED,lw:.9,r:3}); return; }
        txt(els,t,qx,py+ch-5,11,{w:cw/4-1}); if (key && t===r.p) { caja(els,qx-cw/8+1,py+ch-10.5,cw/4-2,7.5,{stroke:RED,lw:.9,r:3}); } }); }); } });

/* =============== EMOCIONES Y CONVIVENCIA =============== */
const EMOC=L('alegre triste enojado asustado sorprendido tranquilo cansado nervioso aburrido vergüenza');
const SENTIR=[['Me regalan algo que me gusta.','premio','alegre'],['Se me rompe un juguete.','llorar','triste'],['Me sacan mi lápiz sin pedir.','lápiz','enojado'],['Escucho un ruido muy fuerte.','gritar','asustado'],['Jugué y corrí mucho.','correr','cansado'],['Tengo que hablar delante de todos.','hablar','nervioso'],['Me abraza alguien que quiero.','abrazar','alegre'],['Mi amiga no vino hoy.','amigos','triste']];
def('apEmociones',{ minimo:[118,150], tema:5, name:'Reconocer emociones', desc:'Nombrar caras y pensar cómo se siente alguien.',
  groups:[uni('modo','Actividad',[['unir','Unir cara y palabra'],['situacion','¿Cómo se siente?']])],
  gen(sel){ if (sel.modo==='situacion') return { m:'s', l:tomar(SENTIR,poco()?3:4).map(([t,k,r])=>({ t,k,r, op:mez([r,...tomar(EMOC.filter(z=>z!==r && !(r==='alegre'&&z==='tranquilo')),2)]) })) };
    const l=tomar(EMOC,poco()?3:5); return { m:'u', a:l.map(k=>[k,'','',k]), o:desorden(l.length) }; },
  draw(els,d,x,y,w,h,key){
    if (d.m==='u') return unir(els,d,x,y,w,h,key,y+consigna(els,x,y,w,['mirar','unir'],'Uní cada cara con lo que siente.'));
    const cy=y+consigna(els,x,y,w,['escuchar','pensar','marcar'],'¿Cómo te sentís cuando pasa esto? Rodeá. Puede haber más de una respuesta.'), fh=(y+h-cy)/d.l.length;
    d.l.forEach((a,j)=>{ const py=cy+j*fh; caja(els,x,py,w,fh-3,{stroke:'#999'}); img(els,a.k,x+3,py+3,14); txt(els,a.t,x+20,py+12,13,{a:'left',b:true,w:w-24});
      const s=Math.min(fh-30,w/3-12); a.op.forEach((k,i)=>{ const px=x+i*w/3+(w/3-s)/2; img(els,k,px,py+19,s); txt(els,k,px+s/2,py+23+s,10); if (key && k===a.r) marca(els,px+s/2,py+19+s/2,s*.58); }); }); } });

def('apSiento',{ tema:5, name:'Hoy me siento… y puedo…', desc:'Reconocer lo que siento y elegir qué hacer.', noKey:true,
  groups:[uni('modo','Actividad',[['siento','¿Cómo me siento y qué puedo hacer?'],['enojo','¿Qué puedo hacer cuando me enojo?']])],
  gen(sel){ return { m:sel.modo }; },
  draw(els,d,x,y,w,h){
    const enojo=d.m==='enojo'; let cy=y+consigna(els,x,y,w,[enojo?'enojado':'pensar','marcar'],enojo?'Cuando me enojo, puedo… Rodeá lo que te ayuda.':'¿Cómo te sentís hoy? Rodeá una cara.');
    if (!enojo){ cy+=grilla(8,4,x,cy,w,h*.38,(i,px,py,s)=>tarjeta(els,px,py,s,s,EMOC[i],EMOC[i],{marco:1}),3,42)+8; cy+=consigna(els,x,cy,w,['ayuda','marcar'],'¿Qué podés hacer? Rodeá.'); }
    const op=[['respirar','Respirar hondo'],['agua','Tomar agua'],['ayuda','Pedir ayuda'],['descansar','Descansar'],['dibujar','Dibujar'],['hablar','Contarlo']];
    grilla(6,3,x,cy,w,y+h-cy-(enojo?40:0),(i,px,py,s)=>tarjeta(els,px,py,s,s,op[i][0],op[i][1],{marco:1}),4,52);
    if (enojo){ txt(els,'Otra cosa que me ayuda:',x,y+h-28,13,{a:'left',b:true}); caja(els,x,y+h-24,w,23,{stroke:'#999'}); } } });

const HISTORIAS={
  turno:{ t:'Espero mi turno', p:[['jugar','A veces quiero jugar ya.'],['turno','Otra persona está jugando.'],['esperar','Puedo esperar. Respiro o miro.'],['alegre','Después me toca a mí.']] },
  ayuda:{ t:'Pido ayuda', p:[['problema','A veces algo no me sale.'],['parar','Paro un momento.'],['ayuda','Levanto la mano y pido ayuda.'],['bien','Me ayudan y puedo seguir.']] },
  cambio:{ t:'Hoy hay un cambio', p:[['lunes','Sé lo que hago cada día.'],['cambio','A veces algo cambia.'],['preguntar','Puedo preguntar qué va a pasar.'],['tranquilo','Está bien. Sigo tranquilo.']] },
  saludo:{ t:'Saludo al llegar', p:[['escuela','Llego a la escuela.'],['mirar','Miro a las personas.'],['saludar','Digo «hola» o saludo con la mano.'],['amigos','Así saben que llegué.']] },
  ruido:{ t:'Hay mucho ruido', p:[['gritar','A veces hay mucho ruido.'],['nervioso','El ruido me puede molestar.'],['hablar','Le digo a la maestra.'],['silencio','Busco un lugar más tranquilo.']] },
};
def('apSociales',{ tema:5, name:'Historias sociales', desc:'Situaciones cotidianas contadas paso a paso.', noKey:true, limpia:true,
  groups:[uni('h','Historia',Object.entries(HISTORIAS).map(([k,v])=>[k,v.t]))],
  gen(sel){ return { h:HISTORIAS[sel.h]||HISTORIAS.turno }; },
  draw(els,d,x,y,w,h){
    const fh=(y+h-y-14)/4; txt(els,d.h.t,x+w/2,y+7,20,{b:true,w});
    d.h.p.forEach(([k,t],i)=>{ const py=y+14+i*fh, s=Math.min(fh-8,w*.3); caja(els,x,py,w,fh-4,{lw:.7}); img(els,k,x+5,py+(fh-4-s)/2,s);
      let z=17, ls; while ((ls=wrapText(t,z,w-s-18)).length*z*.424>fh-7 && z>10) z--; const il=z*.424; ls.forEach((ln,j)=>els.push({t:'text', x:x+s+12, y:py+(fh-4)/2+2-(ls.length-1)*il/2+j*il, s:z, str:ln})); }); } });

def('apAuto',{ minimo:[118,150], tema:5, name:'¿Cómo me fue?', desc:'Autoevaluación corta al terminar una tarea.', noKey:true, groups:[],
  gen(){ return {}; },
  draw(els,d,x,y,w,h){
    let cy=y; const fila=(pics,cons,op)=>{ cy+=consigna(els,x,cy,w,pics,cons); const cw=w/op.length, s=Math.min(cw-6,h*.2); op.forEach(([k,t],i)=>tarjeta(els,x+i*cw+2,cy,cw-4,s,k,t,{marco:1})); cy+=s+7; };
    fila(['pensar','marcar'],'¿Cómo me fue?',[['alegre','Bien'],['tranquilo','Más o menos'],['triste','Me costó']]);
    fila(['ayuda','marcar'],'¿Qué me ayudó?',[['mirar','Mirar el ejemplo'],['ayuda','Pedir ayuda'],['descansar','Descansar'],['silencio','El silencio']]);
    fila(['idea','marcar'],'La próxima vez quiero…',[['escuchar','Escuchar'],['preguntar','Preguntar'],['esperar','Ir despacio']]); } });

/* =============== PARA RECORTAR Y PLASTIFICAR =============== */
const AGENDA=L('saludar leer escribir matemática recreo merienda pintar educación_física música plástica computadora inglés jugar baño descansar guardar salida');
def('apAgenda',{ tema:6, name:'Agenda visual del día', desc:'Tarjetas para armar y mover la agenda.', noKey:true, limpia:true,
  groups:[{ id:'act', label:'Actividades del día', type:'multi', options:AGENDA.map(k=>({v:k,t:nom(k)})), def:['saludar','leer','matemática','recreo','merienda','pintar','jugar','salida'] },G_PAL],
  gen(sel){ return { l:(sel.act&&sel.act.length?sel.act:['saludar','recreo']).slice(0,12), pal:sel.palabra!=='no' }; },
  draw(els,d,x,y,w,h){
    txt(els,'Mi día',x+w*.14,y+7,18,{b:true});
    const n=d.l.length, fh=Math.min(34,(h-12)/Math.max(n,1));
    for (let i=0;i<n;i++){ caja(els,x,y+11+i*fh,w*.28,fh-2,{lw:.9}); txt(els,String(i+1),x+4,y+11+i*fh+6,10,{a:'left'}); }
    const ox=x+w*.32, cols=n>8?3:2; txt(els,'Recortar y plastificar',ox+w*.34,y+7,11,{c:'#555'});
    const cw=(w*.68)/cols, ch=Math.min(cw*1.05,(h-12)/Math.ceil(n/cols));
    d.l.forEach((k,i)=>tarjeta(els,ox+(i%cols)*cw,y+11+Math.floor(i/cols)*ch,cw,ch,k,d.pal?nom(k):'')); } });

def('apPrimero',{ tema:6, name:'Primero y después', desc:'Tablero para anticipar dos momentos.', noKey:true, limpia:true, groups:[G_PAL],
  gen(sel){ return { l:L('leer escribir pintar matemática jugar recreo descansar computadora merienda'), pal:sel.palabra!=='no' }; },
  draw(els,d,x,y,w,h){
    const c=w/2-7, t=Math.min(c,h*.4);
    [['Primero',x],['Después',x+w-c]].forEach(([n,px])=>{ txt(els,n,px+c/2,y+8,24,{b:true}); caja(els,px,y+12,c,t,{lw:1.4}); });
    txt(els,'→',x+w/2,y+12+t/2+4,28,{b:true});
    const cy=y+t+22; txt(els,'Recortar y plastificar',x+w/2,cy,11,{c:'#555'});
    grilla(d.l.length,3,x,cy+4,w,y+h-cy-4,(i,px,py,s)=>tarjeta(els,px,py,s,s,d.l[i],d.pal?nom(d.l[i]):''),0,46); } });

def('apRutina',{ tema:6, name:'Pasos de una rutina', desc:'Secuencia para colgar y marcar cada paso.', noKey:true, limpia:true, groups:[G_RUT],
  gen(sel){ return { r:RUTINAS[sel.rutina]||RUTINAS.manos }; },
  draw(els,d,x,y,w,h){
    txt(els,d.r.t,x+w/2,y+8,22,{b:true,w}); const fh=(h-14)/d.r.p.length;
    d.r.p.forEach(([k,t],i)=>{ const py=y+14+i*fh, s=Math.min(fh-8,w*.32); caja(els,x,py,w,fh-4,{lw:.9});
      els.push({t:'rect', x:x+4, y:py+(fh-4)/2-7, w:14, h:14, r:7, fill:'#1a1a1a'}); txt(els,String(i+1),x+11,py+(fh-4)/2+2.6,20,{b:true,c:'#ffffff'});
      img(els,k,x+22,py+(fh-4-s)/2,s); txt(els,t,x+28+s,py+fh/2,18,{a:'left',b:true,w:w-s-50}); caja(els,x+w-18,py+(fh-4)/2-7,14,14,{lw:.9}); }); } });

const PEDIR={
  pedir:[['ayuda','Ayuda'],['agua','Agua'],['baño','Baño'],['descansar','Descanso'],['silencio','Silencio'],['preguntar','Pregunta']],
  quiero:[['quiero','Quiero'],['jugar','Jugar'],['leer','Leer'],['dibujar','Dibujar'],['comer','Comer'],['beber','Tomar agua'],['descansar','Descansar'],['música','Música']],
  sino:[['sí','Sí'],['no','No'],['no_sé','No sé']],
  consignas:[['mirar','Mirá'],['escuchar','Escuchá'],['esperar','Esperá'],['sentarse','Sentate'],['guardar','Guardá'],['pensar','Pensá']],
};
def('apPedir',{ tema:6, name:'Tarjetas para comunicarse', desc:'Para pedir, elegir, responder y dar consignas.', noKey:true, limpia:true,
  groups:[uni('modo','Tarjetas',[['pedir','Para pedir'],['quiero','Tablero «Quiero…»'],['sino','Sí, no y no sé'],['consignas','Llavero de consignas']]),G_TAM,G_PAL],
  gen(sel){ return { m:sel.modo, l:PEDIR[sel.modo]||PEDIR.pedir, c:tam(sel), pal:sel.palabra!=='no' }; },
  draw(els,d,x,y,w,h){
    const cols=d.m==='sino'?1:d.c, cw=Math.min(w/cols,d.m==='sino'?w*.6:w), ch=Math.min(cw*1.1,h/Math.ceil(d.l.length/cols)), ox=x+(w-cw*cols)/2;
    d.l.forEach(([k,t],i)=>{ const px=ox+(i%cols)*cw, py=y+Math.floor(i/cols)*ch; tarjeta(els,px,py,cw,ch,k,d.pal?t:'');
      if (d.m==='consignas') els.push({t:'rect', x:px+cw/2-2.5, y:py+2, w:5, h:5, r:2.5, stroke:'#111111', lw:.4}); }); } });

def('apCalma',{ minimo:d=>d.m==='termoc'?[150,200]:null, tema:6, name:'Emociones y calma', desc:'Termómetro, semáforo, ruleta, respiración y tablero de logros.', noKey:true, limpia:true,
  groups:[uni('modo','Material',[['termo','Termómetro de emociones'],['termoc','Termómetro para completar'],['semaforo','Semáforo'],['ruleta','Ruleta para calmarme'],['respirar','Tarjetas para respirar'],['logros','Tablero de logros']])],
  gen(sel){ return { m:sel.modo }; },
  draw(els,d,x,y,w,h){
    if (d.m==='termo'){ txt(els,'¿Cómo estoy?',x+w/2,y+8,22,{b:true});
      const n=[['enojado','Muy enojado','#e53935'],['nervioso','Nervioso','#fb8c00'],['triste','Triste','#fdd835'],['tranquilo','Tranquilo','#81c784'],['alegre','Contento','#43a047']], fh=(h-20)/5;
      n.forEach(([k,t,c],i)=>{ const py=y+14+i*fh, s=Math.min(fh-6,42); els.push({t:'rect', x:x+w*.14, y:py, w:w*.14, h:fh, r:0, fill:colorDib(c), stroke:'#111111', lw:.6}); img(els,k,x+w*.34,py+(fh-s)/2,s); txt(els,t,x+w*.34+s+6,py+fh/2+2,18,{a:'left',b:true,w:w*.6-s-8}); });
      txt(els,'Se marca con un broche.',x+w/2,y+h-1,10,{c:'#555'}); return; }
    if (d.m==='termoc'){ txt(els,'Hoy mido esta emoción:',x,y+7,15,{a:'left',b:true}); linea(els,x+measure('Hoy mido esta emoción:',15,true)+3,y+8,x+w,y+8,.35,'#777');
      const n=[['5','Muy fuerte','#ef5350'],['4','Fuerte','#ffa726'],['3','Mediana','#ffd54f'],['2','Poquita','#c5e1a5'],['1','Casi nada','#81c784']], y0=y+15, fh=(h-32)/5, tw=Math.min(22,w*.13), R=tw*.78;
      els.push({t:'rect', x:x+R-tw/2, y:y0, w:tw, h:fh*5, r:tw/2, stroke:'#111111', lw:1}); els.push({t:'rect', x:x, y:y0+fh*5-R*1.2, w:2*R, h:2*R, r:R, fill:colorDib('#81c784'), stroke:'#111111', lw:1});
      n.forEach(([k,t,c],i)=>{ const py=y0+i*fh, px=x+2*R+6, pw=w-2*R-6, a=fh-4; if (i<4){ if (!i) els.push({t:'rect', x:x+R-tw/2+2.5, y:py+2.5, w:tw-5, h:fh*.8, r:(tw-5)/2, fill:colorDib(c)}); const b=i?0:fh*.45; els.push({t:'rect', x:x+R-tw/2+2.5, y:py+b, w:tw-5, h:fh-b, r:0, fill:colorDib(c)}); linea(els,x+R-tw/2,py+fh,x+R+tw/2,py+fh,.6,'#111'); } else { els.push({t:'rect', x:x+R-tw/2+2.5, y:py, w:tw-5, h:fh-R*.9, r:0, fill:colorDib(c)}); txt(els,k,x+R,y0+fh*5-R*.2+2.2,17,{b:true}); } if (i<4) txt(els,k,x+R,py+fh/2+2,17,{b:true});
        caja(els,px,py,pw,a,{lw:.7,r:4,stroke:'#111'}); txt(els,t,px+5,py+8,15,{a:'left',b:true}); const r=(a-13)/2; ['Lo noto porque','Me ayuda'].forEach((q,j)=>{ const ly=py+9.5+r*(j+1); txt(els,q,px+5,ly,12,{a:'left'}); linea(els,px+5+measure(q,12)+3,ly+1,px+pw-5,ly+1,.3,'#777'); }); });
      txt(els,'Es más fácil calmarse cuando recién empieza a subir.',x+w/2+R,y+h-1,12,{b:true,w:w-2*R}); return; }
    if (d.m==='semaforo'){ const n=[['#e53935','parar','Paro'],['#fdd835','pensar','Pienso'],['#43a047','hacer','Hago']], fh=h/3, D=Math.min(fh-8,w*.34);
      caja(els,x,y,D+16,h,{lw:1.2,r:8,fill:colorDib('#3a3a3a')}); n.forEach(([c,k,t],i)=>{ const py=y+i*fh+(fh-D)/2; els.push({t:'rect', x:x+8, y:py, w:D, h:D, r:D/2, fill:colorDib(c), stroke:'#111111', lw:.8});
        const s=Math.min(fh-20,w-D-40); img(els,k,x+D+24,y+i*fh+4,s); txt(els,t,x+D+24+s/2,y+i*fh+s+13,22,{b:true}); }); return; }
    if (d.m==='ruleta'){ const op=[['respirar','Respiro'],['agua','Tomo agua'],['descansar','Descanso'],['dibujar','Dibujo'],['abrazar','Pido un abrazo'],['hablar','Lo cuento']];
      txt(els,'Ruleta para calmarme',x+w/2,y+8,20,{b:true,w}); const rad=Math.min(w/2-1,(h-30)/2), cx=x+w/2, cy=y+14+rad;
      for (let i=0;i<72;i++){ const a=i*Math.PI/36, b=(i+1)*Math.PI/36; linea(els,cx+rad*Math.cos(a),cy+rad*Math.sin(a),cx+rad*Math.cos(b),cy+rad*Math.sin(b),1,'#111'); }
      op.forEach(([k,t],i)=>{ const a=i*Math.PI/3-Math.PI/2, m=a+Math.PI/6; linea(els,cx,cy,cx+rad*Math.cos(a),cy+rad*Math.sin(a),.8,'#111');
        const s=rad*.34, px=cx+rad*.64*Math.cos(m), py=cy+rad*.64*Math.sin(m); img(els,k,px-s/2,py-s/2-3,s); txt(els,t,px,py+s/2+1,11,{b:true,w:rad*.45}); });
      els.push({t:'rect', x:cx-4, y:cy-4, w:8, h:8, r:4, fill:'#111111'}); txt(els,'Recortar el círculo y poner una flecha o un broche.',x+w/2,y+h-1,10,{c:'#555',w}); return; }
    if (d.m==='respirar'){ const n=[['flor','Huelo la flor','(entra el aire)'],['globo','Inflo el globo','(sale el aire)'],['estrella','Respiro 3 veces','despacio'],['tortuga','Voy despacio','como la tortuga']], cw=w/2, ch=h/2;
      n.forEach(([k,t,s],i)=>{ const px=x+(i%2)*cw, py=y+Math.floor(i/2)*ch; corte(els,px,py,cw,ch); const z=Math.min(cw-10,ch-28); img(els,k,px+(cw-z)/2,py+4,z); txt(els,t,px+cw/2,py+ch-13,16,{b:true,w:cw-6}); txt(els,s,px+cw/2,py+ch-6,11,{w:cw-6}); }); return; }
    txt(els,'Mis logros',x+w/2,y+8,22,{b:true}); txt(els,'Cuando lleno los casilleros, puedo:',x,y+20,13,{a:'left',b:true,w:w-40}); caja(els,x+w-34,y+12,34,30,{lw:1});
    const n=10, cols=5, cy=y+50; grilla(n,cols,x,cy,w,h*.34,(i,px,py,s)=>{ caja(els,px,py,s,s,{lw:.9}); txt(els,String(i+1),px+3,py+6,10,{a:'left',c:'#777'}); },4,40);
    const fy=cy+h*.4; txt(els,'Fichas para recortar',x+w/2,fy,11,{c:'#555'}); grilla(n,cols,x,fy+4,w,y+h-fy-4,(i,px,py,s)=>tarjeta(els,px,py,s,s,'premio',''),3,32); } });

def('apJuegos',{ tema:6, name:'Juegos para recortar', desc:'Memotest, dominó, lotería, rompecabezas y broches.', noKey:true, limpia:true,
  groups:[uni('juego','Juego',[['memo','Memotest'],['dom','Dominó de dibujos'],['domn','Dominó de números'],['doms','Dominó de sílabas'],['lot','Lotería'],['romp','Rompecabezas'],['broche','Unir con broches']]),
    { ...uni('piezas','Piezas del rompecabezas',[['4','4'],['6','6'],['9','9']]), showIf:s=>s.juego==='romp' }],
  gen(sel){ const p=Number(sel.piezas)||4;
    if (sel.juego==='memo') return { m:'memo', l:mez(tomar(TODAS,poco()?4:6).flatMap(k=>[k,k])) };
    if (sel.juego==='dom'){ const s=tomar(COSAS.animales,poco()?4:5), l=[]; for (let i=0;i<12;i++) l.push([s[i%s.length], s[(i+1+Math.floor(i/s.length))%s.length]]); return { m:'dom', l }; }
    if (sel.juego==='domn') return { m:'domn', l:mez(Array.from({length:12},(_,i)=>[String(i%6+1), (i+Math.floor(i/6))%6+1])) };
    if (sel.juego==='doms'){ const P=[['ca','sa'],['sa','po'],['po','llo'],['llo','ver'],['ga','to'],['to','ro'],['ro','sa'],['ma','no'],['no','che'],['va','ca'],['lu','na'],['pe','rro']]; return { m:'doms', l:mez(P) }; }
    if (sel.juego==='lot') return { m:'lot', p:[tomar(TODAS,6),tomar(TODAS,6),tomar(TODAS,6)] };
    if (sel.juego==='broche') return { m:'broche', l:Array.from({length:4},()=>{ const k=uno(TODAS); return { k, op:mez([k,...tomar(TODAS.filter(z=>z!==k),2)]) }; }) };
    return { m:'romp', p, k:uno(COSAS.animales) }; },
  draw(els,d,x,y,w,h){
    if (d.m==='memo'){ grilla(d.l.length,3,x,y,w,h,(i,px,py,s)=>tarjeta(els,px,py,s,s,d.l[i],nom(d.l[i])),0,62); return; }
    if (d.m==='dom'||d.m==='domn'||d.m==='doms'){ const cw=w/2, ch=h/6;
      d.l.forEach(([a,b],i)=>{ const px=x+(i%2)*cw, py=y+Math.floor(i/2)*ch; corte(els,px,py,cw,ch); linea(els,px+cw/2,py+3,px+cw/2,py+ch-3,.8,'#111');
        const s=Math.min(cw/2-6,ch-6), c1=px+cw/4, c2=px+cw*.75, m=py+ch/2;
        if (d.m==='dom'){ img(els,a,c1-s/2,m-s/2,s); img(els,b,c2-s/2,m-s/2,s); }
        else if (d.m==='doms'){ txt(els,a,c1,m+4,28,{b:true,w:cw/2-6}); txt(els,b,c2,m+4,28,{b:true,w:cw/2-6}); }
        else { txt(els,a,c1,m+5,34,{b:true}); const n=Number(b), r=Math.min(3.6,s*.12), pos=[[0,0]]; const q={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n]||pos;
          q.forEach(([u,v])=>els.push({t:'rect', x:c2+u*s*.28-r, y:m+v*s*.3-r, w:2*r, h:2*r, r, fill:'#111111'})); } }); return; }
    if (d.m==='lot'){ const fh=h/3.6; d.p.forEach((l,j)=>{ const py=y+j*(fh+2); caja(els,x,py,w*.66,fh,{lw:1.2}); txt(els,'Cartón '+(j+1),x+w*.68,py+8,13,{a:'left',b:true});
        grilla(6,3,x+2,py+2,w*.66-4,fh-4,(i,px,qy,s)=>{ caja(els,px,qy,s,s,{stroke:'#999'}); img(els,l[i],px+1.5,qy+1.5,s-3); },2,40); });
      const all=[...new Set(d.p.flat())], cy=y+3*(fh+2)+2; grilla(all.length,9,x,cy,w,y+h-cy,(i,px,py,s)=>tarjeta(els,px,py,s,s,all[i],''),0,22); return; }
    if (d.m==='broche'){ const fh=h/d.l.length; d.l.forEach((r,j)=>{ const py=y+j*fh; corte(els,x,py,w,fh-4); const s=Math.min(fh-20,w*.32); img(els,r.k,x+5,py+(fh-4-s)/2,s); linea(els,x+s+12,py+4,x+s+12,py+fh-8,.8,'#111');
        const cw=(w-s-16)/3; r.op.forEach((k,i)=>{ const z=Math.min(cw-4,fh-24), px=x+s+15+i*cw; img(els,k,px+(cw-z)/2,py+5,z); els.push({t:'rect', x:px+cw/2-4, y:py+fh-15, w:8, h:8, r:4, stroke:'#111111', lw:.6}); }); }); return; }
    const [c,f]={4:[2,2],6:[2,3],9:[3,3]}[d.p], L2=Math.min(w/c,(h*.72)/f), ow=L2*c, oh=L2*f, ox=x+(w-ow)/2, s=Math.min(ow,oh);
    img(els,d.k,ox+(ow-s)/2,y+(oh-s)/2,s); for (let i=0;i<=c;i++) linea(els,ox+i*L2,y,ox+i*L2,y+oh,.5,'#333',true); for (let j=0;j<=f;j++) linea(els,ox,y+j*L2,ox+ow,y+j*L2,.5,'#333',true);
    const cy=y+oh+6, z=Math.min(y+h-cy-6,w*.4); txt(els,'Modelo',x+w/2,cy+3,11,{c:'#555'}); img(els,d.k,x+w/2-z/2,cy+5,z); } });

def('apMoviles',{ tema:6, name:'Letras, sílabas y números móviles', desc:'Fichas para formar palabras y cuentas.', noKey:true, limpia:true,
  groups:[uni('modo','Fichas',[['letras','Letras'],['silabas','Sílabas'],['numeros','Números y signos'],['palabras','Palabras con dibujo']]),G_TAM],
  gen(sel){ const m=sel.modo, c=tam(sel);
    if (m==='numeros') return { m, c:c+4, l:'0123456789'.split('').concat('0123456789'.split(''),['+','+','−','−','=','=','>','<']) };
    if (m==='silabas') return { m, c:c+2, l:L('ma me mi mo mu pa pe pi po pu la le li lo lu sa se si so su ta te ti to tu na ne ni no nu') };
    if (m==='palabras') return { m, c:Math.max(2,c), l:tomar(TODAS,(Math.max(2,c))*(c===2?3:4)) };
    return { m:'letras', c:c+4, l:'aaaaeeeeiiiooouubcdfghjklmnñpqrstvwxyzlmnprst'.split('') }; },
  draw(els,d,x,y,w,h){
    const filas=Math.ceil(d.l.length/d.c), cw=w/d.c, ch=Math.min(cw*1.15,h/filas);
    d.l.forEach((l,i)=>{ const px=x+(i%d.c)*cw, py=y+Math.floor(i/d.c)*ch;
      if (d.m==='palabras') return tarjeta(els,px,py,cw,ch,l,nom(l));
      corte(els,px,py,cw,ch); txt(els,l,px+cw/2,py+ch/2+Math.min(ch,cw)*.2,Math.min(ch,cw)*1.7,{b:true,w:cw-3}); }); } });

def('apMate',{ tema:6, name:'Material de matemática', desc:'Tira numérica, cuadro del 100, marcos de diez, dinero y reloj.', noKey:true, limpia:true,
  groups:[uni('modo','Material',[['tira','Tira numérica'],['cien','Cuadro del 100'],['marco','Marcos de diez'],['dinero','Monedas y billetes para jugar'],['reloj','Reloj con agujas']])],
  gen(sel){ return { m:sel.modo }; },
  draw(els,d,x,y,w,h){
    if (d.m==='tira'){ for (let f=0;f<3;f++){ const py=y+f*34; for (let i=0;i<10;i++){ const n=f*10+i+1, cw=w/10; caja(els,x+i*cw,py,cw,22,{r:0,lw:.7}); txt(els,String(n),x+i*cw+cw/2,py+14,20,{b:true,w:cw-2}); } corte(els,x,py-3,w,28); }
      return; }
    if (d.m==='cien'){ const c=Math.min(w/10,h/10); for (let i=0;i<100;i++){ const px=x+(w-c*10)/2+(i%10)*c, py=y+Math.floor(i/10)*c; caja(els,px,py,c,c,{r:0,stroke:'#333'}); txt(els,String(i+1),px+c/2,py+c/2+2,14,{b:true,w:c-2}); } return; }
    if (d.m==='marco'){ const c=Math.min(w/5,h/9); [0,1,2].forEach(k=>{ const py=y+k*(2*c+6); for (let i=0;i<10;i++) caja(els,x+(w-5*c)/2+(i%5)*c,py+Math.floor(i/5)*c,c,c,{r:0,lw:.9}); });
      const fy=y+3*(2*c+6); grilla(20,10,x,fy,w,y+h-fy,(i,px,py,s)=>{ corte(els,px,py,s,s); els.push({t:'rect', x:px+s*.15, y:py+s*.15, w:s*.7, h:s*.7, r:s*.35, fill:i<10?colorDib('#e53935'):dibPintar()?'#bdbdbd':'#1e73e8', stroke:'#111111', lw:.4}); },0,18); return; }
    if (d.m==='dinero'){ const mon=[1,2,5,10,1,2,5,10,1,1], bil=[20,50,100,200,20,50];
      txt(els,'Para jugar. No es dinero de verdad.',x+w/2,y+4,10,{c:'#555'});
      grilla(mon.length,5,x,y+8,w,h*.34,(i,px,py,s)=>{ els.push({t:'rect', x:px, y:py, w:s, h:s, r:s/2, stroke:'#111111', lw:1, fill:'#ffe9a8'}); txt(els,'$'+mon[i],px+s/2,py+s/2+3,22,{b:true,w:s-6}); },5,30);
      const cy=y+8+h*.37, bw=w/2-3, bh=Math.min(38,(y+h-cy)/3-3); bil.forEach((v,i)=>{ const px=x+(i%2)*(bw+6), py=cy+Math.floor(i/2)*(bh+3); caja(els,px,py,bw,bh,{lw:1,fill:'#e3f2e3'}); caja(els,px+3,py+3,bw-6,bh-6,{stroke:'#777'}); txt(els,'$ '+v,px+bw/2,py+bh/2+4,28,{b:true}); }); return; }
    const rad=Math.min(w/2-2,h*.36), cx=x+w/2, cy=y+rad+2;
    for (let i=0;i<90;i++){ const a=i*Math.PI/45, b=(i+1)*Math.PI/45; linea(els,cx+rad*Math.cos(a),cy+rad*Math.sin(a),cx+rad*Math.cos(b),cy+rad*Math.sin(b),1.4,'#111'); }
    for (let n=1;n<=12;n++){ const a=n*Math.PI/6-Math.PI/2; txt(els,String(n),cx+rad*.8*Math.cos(a),cy+rad*.8*Math.sin(a)+3,22,{b:true}); linea(els,cx+rad*.92*Math.cos(a),cy+rad*.92*Math.sin(a),cx+rad*Math.cos(a),cy+rad*Math.sin(a),1,'#111'); }
    els.push({t:'rect', x:cx-2, y:cy-2, w:4, h:4, r:2, fill:'#111111'});
    const ay=cy+rad+10; [['Aguja corta (horas)',rad*.55,11,'#1a1a1a'],['Aguja larga (minutos)',rad*.8,8,'#e53935']].forEach(([t,l,a,c],i)=>{ const py=ay+i*22; els.push({t:'rect', x:cx-l/2, y:py, w:l, h:a, r:a/2, fill:c}); els.push({t:'rect', x:cx-l/2+2, y:py+a/2-1.5, w:3, h:3, r:1.5, fill:'#ffffff'}); txt(els,t,cx,py+a+6,11); }); } });

def('apMesa',{ tema:6, name:'Ayudas de mesa', desc:'Ventanita de lectura, tira de letras y números, cartel con nombre y hoja para repasar.', noKey:true, limpia:true,
  groups:[uni('modo','Material',[['ventana','Ventanita de lectura'],['tira','Abecedario y números'],['nombre','Cartel con el nombre'],['borrar','Repasar y borrar']]),
    { id:'nombre', label:'Nombres (uno por renglón, hasta 4)', type:'texto', rows:4, def:'', showIf:s=>s.modo==='nombre' }],
  gen(sel){ return { m:sel.modo, n:String(sel.nombre||'').split('\n').map(z=>z.trim()).filter(Boolean).slice(0,4) }; },
  draw(els,d,x,y,w,h){
    if (d.m==='ventana'){ for (let i=0;i<4;i++){ const py=y+i*(h/4); corte(els,x,py,w,h/4-6); caja(els,x+10,py+(h/4-6)/2-6,w-20,12,{lw:1.4,r:1}); txt(els,'Recortar el hueco del medio',x+w/2,py+(h/4-6)/2+1.5,9,{c:'#999'}); } return; }
    if (d.m==='tira'){ const abc='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split(''), nums=Array.from({length:21},(_,i)=>String(i));
      for (let k=0;k<3;k++){ const py=y+k*(h/3); corte(els,x,py,w,h/3-6); const fila=(l,cols,qy,al)=>l.forEach((t,i)=>{ const cw=(w-6)/cols, px=x+3+(i%cols)*cw, yy=qy+Math.floor(i/cols)*al; caja(els,px,yy,cw,al,{r:0,stroke:'#777'}); txt(els,l===abc?t+t.toLowerCase():t,px+cw/2,yy+al*.68,16,{b:true,w:cw-1.5}); });
        const al=Math.min(12,(h/3-16)/5); fila(abc,9,py+4,al); fila(nums,11,py+7+al*3,al); } return; }
    if (d.m==='nombre'){ const n=d.n.length?d.n:['','','','']; n.forEach((t,i)=>{ const py=y+i*(h/4); corte(els,x,py,w,h/4-6); img(els,uno(COSAS.animales),x+5,py+8,Math.min(30,h/4-22));
        if (t) txt(els,t,x+w/2+16,py+h/8+4,40,{b:true,w:w-50}); else linea(els,x+45,py+h/8+6,x+w-8,py+h/8+6,.7,'#555'); }); return; }
    txt(els,'Plastificar y escribir con marcador borrable.',x+w/2,y+4,10,{c:'#555'});
    const fh=(h-10)/6; ['a e i o u','1 2 3 4 5','m p s l t','6 7 8 9 0','A E I O U',''].forEach((t,i)=>{ const py=y+10+i*fh, c=fh*.28; [0,1,2].forEach(k=>linea(els,x,py+c*(k+.4),x+w,py+c*(k+.4),k===2?.6:.3,k===2?'#333':'#aaa',k===1));
      t.split(' ').filter(Boolean).forEach((ch,j)=>txt(els,ch,x+10+j*(w/5),py+c*2.4,c*5.2,{c:'#c4c4c4'})); }); } });

/* =============== Qué se quiere trabajar, y cómo sale la hoja =============== */
const SIN_CONSIGNA=['apAgenda','apPrimero','apRutina','apPedir','apCalma','apJuegos','apMoviles','apMate','apMesa','apSociales'];
/* Cada hoja puede servir para varias cosas. Incluye las hojas comunes que conviene tener a mano. */
const TRABAJAR=[
  ['inicial','Hechas para Inicial',''],   // la lista la completa inicial.js
  ['atencion','Atención','apTachar apDistinto apContar apDiferencias apLaberinto apInstrucciones apMenos apColores apSombra apCompras sopaL'],
  ['memoria','Memoria','apMemoria apCompras apInstrucciones apSeries apJuegos apContrario'],
  ['autocontrol','Autocontrol','apMenos apContrario apColores apSituaciones apSiento apSociales apCalma emRespiro emPlan emGlobo emRincon emLimites emTamano'],
  ['flexibilidad','Flexibilidad','apRegla apSeries apSituaciones apContrario apSociales reEncajar'],
  ['planificar','Planificar y organizar','apPasos apTamano apMochila apSemana apNecesito apLaberinto apAgenda apPrimero apRutina ordenarOr recorrido'],
  ['razonar','Razonamiento','apSeries apClasificar apFalta apSudoku apAdivinanzas apSituaciones apTamano apRegla recorrido adivNum reTangram reEncajar'],
  ['lenguaje','Lenguaje','apAcciones apContrarios apFrases apEspacio apAdivinanzas apInstrucciones fonologica silabasPal letras nombrarDib lecturaIni comprension ordenarOr unir completar'],
  ['motricidad','Motricidad','apCaminos apCopiar apPuntos apLaberinto apClasificar apSemana caligrafia pintarNum apMesa reFormas reTiras reMitad'],
  ['percepcion','Percepción visual','apSombra apDiferencias apDistinto apTachar apCopiar apEspacio apPuntos reFormas reTangram reMosaico reEncajar reMitad'],
  ['rutinas','Rutinas y comunicación','apAgenda apPrimero apRutina apPasos apNecesito apPedir apSociales'],
  ['lectura','Lectura y escritura','fonologica laQueNoVa silabasPal letras caligrafia cursiva nombrarDib palParecidas lecturaIni comprension ordenarOr loMismo sopaL completar unir apMoviles apMesa apFrases apAcciones'],
  ['matematica','Matemática','cuentaDib conteoDib sumas restas numCien hora dinero kiosco pintarNum apContar apTamano apSeries apMate reTiras'],
  ['recortar','Para recortar y plastificar',null],
];
const AJUSTES=[['pocos','Menos ejercicios'],['grande','Letra grande'],['mayus','Mayúscula de imprenta'],['separada','Letras más separadas'],['bn','Alto contraste (texto y líneas en negro)'],['grueso','Líneas gruesas'],['pictos','Pictogramas en la consigna'],['recuadros','Cada ejercicio en un recuadro'],['casilla','Casilla para marcar lo hecho'],['ejemplo','Primer ejercicio resuelto como ejemplo'],['facil','Nivel fácil']];
let EST={ s:[], previo:null }, abierto=false;
function aplicar(){
  const on=k=>EST.s.includes(k);
  const ahora={ scale:OPT.scale, upper:OPT.upper, disl:OPT.adapt.disl, bn:OPT.adapt.bn, nivel:OPT.nivel };
  if (!EST.previo && EST.s.length) EST.previo=ahora;
  const p=EST.previo;
  if (p){ OPT.scale=on('grande')?Math.max(p.scale,1.2):p.scale; OPT.upper=on('mayus')||p.upper; OPT.adapt.disl=on('separada')||p.disl; OPT.adapt.bn=on('bn')||p.bn; OPT.nivel=on('facil')?'facil':p.nivel; }
  OPT.ap={ pocos:on('pocos'), contraste:on('bn'), pictosHoja:on('pictos'), recuadros:on('recuadros'), casilla:on('casilla'), ejemplo:on('ejemplo'), grueso:on('grueso') };
  if (!EST.s.length) EST.previo=null;
  [['scale','value',String(OPT.scale)],['upper','checked',OPT.upper],['nivel','value',OPT.nivel],['adDisl','checked',OPT.adapt.disl],['adBn','checked',OPT.adapt.bn]].forEach(([id,k,v])=>{ if ($(id)) $(id)[k]=v; });
}
function guardar(){ try{ localStorage.setItem('hojas-apoyo', JSON.stringify(EST)); }catch(e){} }
function cambiar(s){ EST.s=s; aplicar(); guardar(); pintarPaneles(); save(); if (state.data) regenerate(); }
function panel(){
  const d=document.createElement('div'); d.className='apoyo-panel';
  d.innerHTML=`<details ${abierto?'open':''}><summary><b>Cómo sale la hoja</b> <span class="hint">· ${EST.s.length?EST.s.length+(EST.s.length===1?' ajuste activado':' ajustes activados'):'sin ajustes'}</span></summary>${AJUSTES.map(([k,t])=>`<label class="check"><input type="checkbox" value="${k}" ${EST.s.includes(k)?'checked':''}> ${t}</label>`).join('')}
    <p class="help">Se aplica a todas las hojas hasta que lo quites.</p>${EST.s.length?'<button type="button" class="btn">Quitar todos los ajustes</button>':''}</details>`;
  d.querySelector('details').ontoggle=e=>{ abierto=e.target.open; };
  d.querySelectorAll('input').forEach(i=>i.onchange=()=>{ abierto=true; cambiar(AJUSTES.map(a=>a[0]).filter(k=>k===i.value?i.checked:EST.s.includes(k))); });
  const q=d.querySelector('button'); if (q) q.onclick=()=>cambiar([]);
  return d;
}
function pintarPaneles(){
  const a=$('apoyoAjustar'); if (a){ a.innerHTML=''; a.appendChild(panel()); }
}

window.APOYOS={
  /* piezas para que otras secciones (emociones.js) armen hojas con el mismo mecanismo */
  kit:{ def, img, txt, caja, linea, corte, consigna, tarjeta, uni, tomar, mez, uno, poco },
  EMOCIONES:[],
  COLOREAR:[],
  CARATULAS:[], STICKERS:[],   // caratulas.js y stickers.js: van en «Mi aula»
  LISTA_INI:[],   // inicial.js
  RECORTABLES:[],   // recortables.js: van en «Juegos y repaso»
  TRABAJAR,
  pintarPaneles,
  /* se llama una vez, antes de dibujar la pantalla */
  registrar(){
    const emo=this.EMOCIONES.flatMap(([tema,l])=>l.split(' ').map(id=>({ id, name:AP[id].name, tema, ready:true }))), enEmo=new Set([...emo.map(i=>i.id),...this.COLOREAR,...this.CARATULAS,...this.STICKERS,'indiceArte','calendarioMes','rubricaBanco',...this.RECORTABLES,...this.ESCAPE.map(e=>e[1]),...this.LISTA_INI.map(e=>e[0])]);
    CATALOG.splice(3,0,{ id:'emociones', name:'Emociones', items:emo });   // después de Ciencias
    CATALOG.find(a=>a.id==='juegos').items.push(...this.RECORTABLES.map(id=>({ id, name:AP[id].name, tema:'Rompecabezas para recortar', ready:true })), ...this.COLOREAR.map(id=>({ id, name:AP[id]?AP[id].name:ACTIVITIES[id].title, tema:'Colorear', ready:true })));
    CATALOG.find(a=>a.id==='aula').items.unshift(...this.CARATULAS.map(id=>({ id, name:AP[id].name, tema:'Carátulas', ready:true })), ...this.STICKERS.map(id=>({ id, name:AP[id].name, tema:'Stickers', ready:true })));
    { const I=CATALOG.find(a=>a.id==='aula').items; I.splice(I.findIndex(i=>i.id==='etiquetasArte'),0,{ id:'indiceArte', name:AP.indiceArte.name, tema:'Obras de arte', ready:true }); }   // indice-arte.js
    { const I=CATALOG.find(a=>a.id==='aula').items; I.splice(I.findIndex(i=>i.id==='planilla'),0,{ id:'calendarioMes', name:AP.calendarioMes.name, tema:'Organizar', ready:true }); }   // calendario.js
    { const I=CATALOG.find(a=>a.items.some(i=>i.id==='rubrica')).items; I.splice(I.findIndex(i=>i.id==='rubrica'),0,{ id:'rubricaBanco', name:AP.rubricaBanco.name, tema:'Para corregir y valorar', ready:true }); }   // indicadores.js
    CATALOG.splice(CATALOG.findIndex(a=>a.id==='juegos')+1,0,{ id:'escape', name:'Salas de Escape', items:this.ESCAPE.map(([tema,id])=>({ id, name:AP[id].name, tema, ready:true })) });   // escape.js
    CATALOG.push({ id:'apoyos', name:'Apoyos', items:ORDEN.filter(id=>!enEmo.has(id)).sort((a,b)=>AP[a].tema-AP[b].tema).map(id=>({ id, name:AP[id].name, tema:TEMAS[AP[id].tema], ready:true })) });
    this.LISTA_INI.forEach(([id,area,tema])=>CATALOG.find(a=>a.id===area).items.push({ id, name:AP[id].name, tema, ready:true }));   // inicial.js
    ORDEN.forEach(id=>{ const a=AP[id];
      const G=a.groups.map(g=>({ ...g })); if (!a.sinConsigna && !SIN_CONSIGNA.includes(id)) G.push({ id:'pictos', label:'Pictogramas en la consigna', type:'single', options:[{v:'si',t:'Mostrar'},{v:'no',t:'Ocultar'}], def:'si' });
      ACTIVITIES[id]={ title:a.name, consigna:a.consigna||'', antes:a.antes, single:true, cols:1, count:a.cantidad||{ label:'Cantidad de hojas', options:[1,2,3,4,5], def:1 }, groups:G, nota:a.nota||'' };
      DESC[id]=a.desc;
      GEN[id]=(sel,count)=>{ const items=(a.hojas ? a.hojas(sel,count) : Array.from({length:count},()=>a.gen(sel))).map(d=>({ type:'ap', full:true, k:id, sinPic:sel.pictos==='no', d }));
        const r={ kind:'blocks', ap:true, cols:1, items }; if (a.limpia) r.limpia=true; if (a.apaisada) r.apaisada=true; if (a.portada) r.portada=r.sinTitulo=true; if (typeof a.noKey==='function' ? a.noKey(sel) : a.noKey){ r.sinRespuestas=true; r.keyItems=SIN_RESP; } else if (a.conSolucion) r.keyItems=items.filter(i=>a.conSolucion(i.d)); return r; };
    });
    BLOCKS.ap={ full:true, h:()=>areaAvail(false),
      draw(els,it,idx,x,y,w,isKey){ sinPic=it.sinPic; const h=contentEnd()-y-(OPT.ap && OPT.ap.grueso ? 3 : 2), q=AP[it.k].minimo, m=typeof q==='function' ? q(it.d) : q, f=m ? Math.min(1,w/m[0],h/m[1]) : 1;
        if (f===1) AP[it.k].draw(els,it.d,x,y,w,h,isKey);
        else { const t=[]; AP[it.k].draw(t,it.d,x/f,y/f,w/f,h/f,isKey); t.forEach(e=>els.push(scaleEl(e,f))); }   // hoja chica o letra grande: se achica lo justo para que entre
        sinPic=false; } };
  },
  iniciar(){
    try{ const g=JSON.parse(localStorage.getItem('hojas-apoyo')||'null'); if (g && Array.isArray(g.s)) EST={ s:g.s, previo:g.previo||null }; }catch(e){}
    aplicar();
  },
};
})();
