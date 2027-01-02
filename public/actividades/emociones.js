/* «Emociones»: medallas, juegos y hojas para reconocer lo que se siente, calmarse y convivir.
   Usa las piezas para dibujar de apoyos.js (APOYOS.kit) y los dibujos propios de emociones-dib.js. */
(function(){
'use strict';
const { img, txt, caja, linea, corte, consigna, tarjeta, uni, tomar, mez, uno, poco }=APOYOS.kit;
const def=(id,o)=>APOYOS.kit.def(id,{ minimo:[158,208], ...o });   // medida mínima para que nada se encime
const Dw=(els,k,x,y,s)=>els.push({t:'img', dib:k, x, y, w:s, h:s});
const col=c=>colorDib(c), PINTAR=()=>dibPintar();
const parrafo=(els,str,x,y,w,s,o={})=>{ const al=s*.44, l=wrapText(str,s,w); l.forEach((t,j)=>els.push({t:'text', x, y:y+j*al, s, str:t, a:o.a||'left', b:o.b, c:o.c})); return l.length*al; };
/* En Inicial, donde irían varios renglones queda el lugar libre para dibujar */
const reng=(els,x,y,w,n,al=9)=>{ if (OPT.grado<0 && n>1) return; for (let i=0;i<n;i++) linea(els,x,y+i*al,x+w,y+i*al,.3,'#777'); };
const renglones=t=>String(t||'').split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
const PASTEL=['#fff3b0','#cfe8ff','#ffd9d2','#dff3d8','#eadcf8','#ffe3c2','#ffd9e6','#d3f1f4'];
const FUERTE=['#ffca28','#42a5f5','#ff7043','#66bb6a','#ab47bc','#ffa726','#ec407a','#26a69a'];
const CARA=[['e_alegria','Alegría'],['e_tristeza','Tristeza'],['e_enojo','Enojo'],['e_miedo','Miedo'],['e_sorpresa','Sorpresa'],['e_calma','Calma'],['e_verguenza','Vergüenza'],['e_carino','Cariño'],['e_aburrido','Aburrimiento'],['e_orgullo','Orgullo'],['e_celos','Celos'],['e_cansancio','Cansancio'],['e_confusion','Confusión'],['e_soledad','Soledad']];
const TONO=[0,1,2,4,5,3,6,6,7,0,3,4,7,1], tono=i=>col(PASTEL[TONO[i]]);   // un color suave para cada emoción
APOYOS.emo={ def, Dw, col, parrafo, reng, renglones, PASTEL, CARA };

/* ---------- Medallas y logros ---------- */
const LOGROS=[['ayude','Ayudé a alguien','elefante'],['anime','Me animé','leon'],['rendi','No me rendí','tortuga'],['equipo','Trabajé en equipo','abeja'],['escuche','Escuché con atención','conejo'],['calma','Me calmé','koala'],['siento','Dije lo que sentía','pajaro'],
  ['compartir','Compartí','frutilla'],['amable','Fui amable','girasol'],['esfuerzo','Me esforcé mucho','hormiga'],['error','Aprendí de un error','oruga'],['nuevo','Probé algo nuevo','globo'],['crear','Tuve una gran idea','unicornio'],['pregunte','Hice buenas preguntas','zorro'],
  ['cuide','Cuidé la naturaleza','brote'],['leer','Leí con ganas','libro'],['escribir','Escribí mi historia','lapiz'],['turno','Esperé mi turno','reloj'],['perdon','Pedí perdón','paraguas'],['alegre','Contagié alegría','sol']];
const G_LOGROS={ id:'logros', label:'Logros', type:'multi', options:LOGROS.map(([v,t])=>({v,t})), def:['ayude','anime','rendi','equipo','escuche','calma'] };
const G_OTROS={ id:'otros', label:'Otros logros (opcional)', type:'texto', rows:3, placeholder:'Uno por renglón. Ej.: Aprendí las tablas', def:'' };
const G_NOM={ id:'conNombres', label:'Una por alumno, con su nombre', type:'single', options:[{v:'no',t:'No'},{v:'si',t:'Sí'}], def:'no', showIf:()=>LISTA.nombres.length>0, help:'Los logros marcados se van turnando. Si marcás uno solo, todos reciben el mismo.' };
const logrosDe=sel=>[...LOGROS.filter(l=>(sel.logros||[]).includes(l[0])),...renglones(sel.otros).map(t=>['x',t.slice(0,40),'estrella'])];
/* Reparte los logros en hojas de «n»; con nombres, uno por alumno */
function repartir(sel,hojas,n){
  const l=logrosDe(sel), lista=l.length?l:LOGROS.slice(0,6), nombres=sel.conNombres==='si' ? LISTA.nombres.map(z=>String(z).trim()).filter(Boolean) : [];
  const total=nombres.length||hojas*n, todos=Array.from({length:total},(_,i)=>({ l:lista[i%lista.length], n:nombres[i]||'', i })), r=[];
  for (let i=0;i<todos.length;i+=n) r.push(todos.slice(i,i+n)); return r;
}
const MEDALLA=[['m_sol'],['m_flor'],['m_estrella'],['m_corazon'],['m_escudo'],['m_roseta','#3a2a00'],['m_nube'],['m_hexa']];
function medalla(els,m,forma,cx,y,s,nombre){
  const [id,tinta]=forma, x=cx-s/2, u=s/120; Dw(els,id,x,y,s); Dw(els,m[2],cx-19.5*u,y+27.5*u,39*u);
  txt(els,m[1],cx,y+86.6*u+Math.min(20,s*.21)*.12,Math.min(20,s*.21),{b:true,w:94*u,c:PINTAR()?'#111111':tinta||'#ffffff'});
  if (nombre!==null){ if (nombre) txt(els,nombre,cx,y+s+5,Math.min(15,s*.2),{b:true,w:s*1.05}); else linea(els,cx-s*.42,y+s+5.5,cx+s*.42,y+s+5.5,.35,'#777'); }
}
def('emMedallas',{ name:'Medallas de logros', desc:'Medallas de colores para recortar, con el logro y el nombre de cada alumno.', noKey:true, limpia:true, sinConsigna:true,
  groups:[G_LOGROS,G_OTROS,{ id:'forma', label:'Diseño', type:'single', options:[['todas','Todos mezclados'],['m_sol','Sol'],['m_flor','Flor'],['m_estrella','Estrella'],['m_corazon','Corazón'],['m_escudo','Escudo'],['m_roseta','Roseta'],['m_nube','Nube'],['m_hexa','Panal']].map(([v,t])=>({v,t})), def:'todas' },
    uni('tam','Tamaño',[['grande','Grandes (4 por hoja)'],['mediana','Medianas (6 por hoja)'],['chica','Chicas (12 por hoja)']],'mediana'),G_NOM],
  hojas(sel,n){ const p={grande:4,mediana:6,chica:12}[sel.tam]||6; return repartir(sel,n,p).map(l=>({ l, p, f:sel.forma })); },
  draw(els,d,x,y,w,h){ const c=d.p===12?3:2, f=d.p/c, cw=w/c, ch=h/f, s=Math.min(cw-6,ch-12);
    d.l.forEach((m,i)=>{ const px=x+(i%c)*cw, py=y+Math.floor(i/c)*ch; corte(els,px,py,cw,ch); medalla(els,m.l,MEDALLA.find(z=>z[0]===d.f)||MEDALLA[m.i%8],px+cw/2,py+(ch-s-7)/2,s,m.n); }); } });

def('emPulseras',{ name:'Pulseras de logros', desc:'Tiras de colores para recortar y poner en la muñeca.', noKey:true, limpia:true, sinConsigna:true, groups:[G_LOGROS,G_OTROS,G_NOM],
  hojas:(sel,n)=>repartir(sel,n,8).map(l=>({ l })),
  draw(els,d,x,y,w,h){ const fh=(h-6)/8, a=fh-4;
    d.l.forEach((m,i)=>{ const py=y+i*fh, c=m.i%8, t=a-5; els.push({t:'rect', x, y:py, w, h:a, r:4, stroke:'#111', lw:.6, fill:col(PASTEL[c])}); els.push({t:'rect', x:x+w-20, y:py, w:20, h:a, r:4, stroke:'#111', lw:.6, fill:col('#ffffff')});
      txt(els,'Pegar',x+w-10,py+a/2+1,9,{c:'#555'}); [x+3,x+w-23-t].forEach(q=>Dw(els,m.l[2],q,py+2.5,t)); [x+t+9,x+w-t-29].forEach(q=>Dw(els,'estrella',q-3.5,py+a/2-3.5,7));
      const cx=x+(w-20)/2, an=w-2*t-62; txt(els,m.l[1],cx,py+a/2+(m.n?-1:2.4),20,{b:true,w:an}); if (m.n) txt(els,m.n,cx,py+a/2+7,13,{w:an}); });
    txt(els,'Recortar cada tira y cerrarla con pegamento o cinta.',x+w/2,y+h-1,10,{c:'#555'}); } });

def('emLogros',{ name:'Mi camino de estrellas', desc:'Una meta y un camino de estrellas para pintar cada vez que sale.', noKey:true,
  groups:[uni('n','Estrellas',[[10,'10'],[15,'15'],[20,'20']],10)], gen:sel=>({ n:Number(sel.n)||10 }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['pensar','pintar'],'Elegí una meta. Pintá una estrella cada vez que te sale.');
    els.push({t:'rect', x, y:cy, w, h:24, r:5, stroke:'#111', lw:.6, fill:col('#fff3b0')}); txt(els,'Mi meta es',x+6,cy+9,15,{a:'left',b:true}); linea(els,x+40,cy+10,x+w-6,cy+10,.35,'#777'); linea(els,x+6,cy+20,x+w-6,cy+20,.35,'#777'); cy+=31;
    const c=5, f=d.n/c, alto=Math.min(y+h-cy-46,f*48), cw=w/c, ch=alto/f, s=Math.min(cw-7,ch-5,30), p=i=>{ const r=Math.floor(i/c), k=i%c; return [x+(r%2?c-1-k:k)*cw+cw/2, cy+r*ch+ch/2]; };
    for (let i=1;i<d.n;i++){ const a=p(i-1), b=p(i); els.push({t:'line', x1:a[0], y1:a[1], x2:b[0], y2:b[1], w:3.4, c:'#ffd9a0'}); }
    for (let i=0;i<d.n;i++){ const [a,b]=p(i); els.push({t:'rect', x:a-s/2-1.5, y:b-s/2-1.5, w:s+3, h:s+3, r:s/2+1.5, stroke:'#111', lw:.5, fill:col(PASTEL[i%8])}); els.push({t:'img', dib:'estrella', x:a-s*.41, y:b-s*.43, w:s*.82, h:s*.82, fijo:1}); txt(els,String(i+1),a,b+1.6,Math.min(12,s*.45),{b:true}); }
    const by=cy+alto+4, bh=y+h-by-4; els.push({t:'rect', x, y:by, w, h:bh, r:5, stroke:'#111', lw:.6, fill:col('#dff3d8')}); const z=Math.min(bh-6,50); Dw(els,'x_capa',x+w-z-4,by+(bh-z)/2,z); txt(els,'¡Lo logré! Lo festejo así:',x+6,by+10,15,{a:'left',b:true}); reng(els,x+6,by+22,w-z-18,Math.max(1,Math.floor((bh-24)/11)+1),11); } });

def('emSuper',{ name:'Mi superpoder', desc:'Pensar qué me sale bien y a quién puedo ayudar.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','escribir'],'Todas las personas tienen algo que les sale bien. ¿Cuál es tu superpoder?');
    const s=Math.min(w*.44,(y+h-cy)*.42); els.push({t:'rect', x, y:cy, w, h:s+8, r:6, stroke:'#111', lw:.6, fill:col('#e3f2fd')}); Dw(els,'x_capa',x+5,cy+4,s);
    const tx=x+s+12, tw=w-s-18; txt(els,'Mi superpoder es',tx,cy+14,17,{a:'left',b:true,w:tw}); reng(els,tx,cy+28,tw,Math.max(2,Math.floor((s-26)/12)),12);
    const by=cy+s+14, ah=(y+h-by)/3; [['Lo uso cuando…','#ffd9e6'],['Con él puedo ayudar a…','#dff3d8'],['Me ayudó a tenerlo…','#fff3b0']].forEach(([t,c],i)=>{ const py=by+i*ah; els.push({t:'rect', x, y:py, w, h:ah-4, r:5, stroke:'#111', lw:.6, fill:col(c)}); txt(els,t,x+5,py+8.5,14,{a:'left',b:true}); const n=Math.max(1,Math.floor((ah-16)/9)); reng(els,x+5,py+18,w-10,n,9); }); } });

def('emFlor',{ name:'Mi flor de cosas buenas', desc:'Escribir o dibujar en cada pétalo algo lindo de uno mismo o de los demás.', noKey:true,
  groups:[uni('modo','En los pétalos va',[['mi','Lo que me gusta de mí'],['quieren','Personas que me quieren'],['bien','Cosas que me hacen bien'],['aprendi','Cosas que aprendí a hacer']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ const T={ mi:['Escribí o dibujá en cada pétalo algo que te gusta de vos.','Yo'], quieren:['Escribí o dibujá en cada pétalo a una persona que te quiere.','Yo'], bien:['Escribí o dibujá en cada pétalo algo que te hace bien.','Me hace bien'], aprendi:['Escribí o dibujá en cada pétalo algo que aprendiste a hacer.','Ya sé'] }[d.m]||['','Yo'];
    const cy=y+consigna(els,x,y,w,['pensar','dibujar'],T[0]), s=Math.min(w,y+h-cy-24); Dw(els,'x_flor',x+(w-s)/2,cy,s); txt(els,T[1],x+w/2,cy+s/2+2,16,{b:true,w:s*.22});
    txt(els,'Cuando la miro, me siento',x,y+h-7,14,{a:'left',b:true}); linea(els,x+66,y+h-6,x+w,y+h-6,.35,'#777'); } });

/* ---------- Reconocer lo que siento ---------- */
def('emDiccionario',{ name:'Mi diccionario de emociones', desc:'Hasta catorce emociones con su personaje, para completar cuándo las siento.', noKey:true,
  groups:[{ id:'cuales', label:'Emociones', type:'multi', options:CARA.map(([v,t])=>({v,t})), def:CARA.slice(0,8).map(c=>c[0]) }], gen:sel=>({ l:CARA.filter(c=>(sel.cuales||[]).includes(c[0])) }),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['mirar','escribir'],'¿Cuándo sentís cada emoción? Escribí o dibujá.'), l=d.l.length?d.l:CARA.slice(0,8), c=2, f=Math.max(3,Math.ceil(l.length/c)), cw=(w-5)/2, ch=(y+h-cy)/f, s=Math.min(ch-13,cw*.36);
    l.forEach(([k,t],i)=>{ const px=x+(i%2)*(cw+5), py=cy+Math.floor(i/2)*ch; els.push({t:'rect', x:px, y:py, w:cw, h:ch-4, r:5, stroke:'#111', lw:.6, fill:tono(CARA.findIndex(z=>z[0]===k))}); Dw(els,k,px+3,py+(ch-4-s-7)/2,s); txt(els,t,px+3+s/2,py+(ch-4-s-7)/2+s+5,12,{b:true,w:s+4});
      const tx=px+s+7, tw=cw-s-11; els.push({t:'rect', x:tx, y:py+4, w:tw, h:ch-12, r:3, stroke:'#bbb', lw:.3, fill:'#ffffff'}); txt(els,'Lo siento cuando…',tx+2.5,py+9,10,{a:'left',w:tw-4}); reng(els,tx+2.5,py+17.5,tw-5,Math.max(1,Math.floor((ch-26)/8)+1),8); }); } });

def('emCaras',{ name:'Dibujo la cara', desc:'Dibujar ojos, cejas y boca según la emoción.', noKey:true, groups:[], gen:()=>({ l:tomar(CARA.slice(0,8),poco()?4:6) }),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['mirar','dibujar'],'Dibujá los ojos, las cejas y la boca. ¿Cómo queda la cara con cada emoción?'), f=d.l.length/2, cw=w/2, ch=(y+h-cy)/f, s=Math.min(ch-15,cw-16);
    d.l.forEach(([k,t],i)=>{ const cx=x+(i%2)*cw+cw/2, py=cy+Math.floor(i/2)*ch; els.push({t:'rect', x:cx-s/2, y:py, w:s, h:s, r:s/2, stroke:'#111', lw:.8, fill:col(PASTEL[(i+0)%8])}); [-1,1].forEach(q=>els.push({t:'rect', x:cx+q*(s/2+1)-3, y:py+s/2-5, w:6, h:10, r:3, stroke:'#111', lw:.7, fill:col(PASTEL[i%8])}));
      txt(els,t,cx,py+s+7,16,{b:true}); }); } });

def('emCuerpo',{ name:'Lo siento en mi cuerpo', desc:'Pintar en la silueta dónde se siente cada emoción.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','pintar'],'Elegí un color para cada emoción. Pintá en el cuerpo dónde la sentís.'), alto=y+h-cy, s=Math.min(alto-26,w*.98), bx=x-s*.17; Dw(els,'x_cuerpo',bx,cy,s);
    const l=CARA.slice(0,7).filter((_,i)=>i!==4), fx=x+w*.64, fh=s/6; l.forEach(([k,t],i)=>{ const py=cy+i*fh, q=Math.min(fh-4,22); Dw(els,k,fx,py,q); txt(els,t,fx+q+3,py+q/2-1,12,{a:'left',b:true}); els.push({t:'rect', x:fx+q+3, y:py+q/2+1.5, w:9, h:9, r:4.5, stroke:'#111', lw:.5}); txt(els,'mi color',fx+q+14,py+q/2+7.6,9.5,{a:'left',c:'#555'}); });
    txt(els,'Hoy siento más',x,y+h-15,14,{a:'left',b:true}); linea(els,x+40,y+h-14,x+w,y+h-14,.35,'#777'); txt(els,'Lo noto porque',x,y+h-4,14,{a:'left',b:true}); linea(els,x+40,y+h-3,x+w,y+h-3,.35,'#777'); } });

def('emGlobo',{ name:'El globo del enojo', desc:'El enojo crece como un globo: qué pasa en cada paso y qué lo desinfla.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','escribir'],'El enojo crece de a poco, como un globo. Completá qué te pasa y qué te ayuda a desinflarlo.'), fh=(y+h-cy)/5, N=['Estoy en calma','Algo me molesta','Me estoy enojando','Tengo mucho enojo','¡Voy a explotar!'], C=['#dff3d8','#f4f7cf','#fff3b0','#ffe3c2','#ffd3cd'];
    N.forEach((t,i)=>{ const py=cy+i*fh, a=fh-3.5, m=Math.min(a-1,44), s=m*(.62+i*.095); els.push({t:'rect', x, y:py, w, h:a, r:5, stroke:'#111', lw:.6, fill:col(C[i])}); Dw(els,'g_globo'+(i+1),x+3+(m-s)/2,py+(a-s)/2,s); const tx=x+m+8, tw=w-m-13;
      txt(els,`${i+1}. ${t}`,tx,py+8,14,{a:'left',b:true}); const r=(a-14)/2; [['Me pasa que',26],['Me ayuda',26]].forEach(([q,z],j)=>{ const ly=py+9+r*(j+1); txt(els,q,tx,ly,11,{a:'left'}); linea(els,tx+z,ly+1,tx+tw,ly+1,.3,'#777'); }); }); } });

def('emDiario',{ name:'Mi semana de emociones', desc:'Un registro corto para marcar cada día cómo me sentí y por qué.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['mirar','marcar'],'Cada día, rodeá cómo te sentiste y escribí por qué.'), fh=(y+h-cy)/5, l=[0,5,8,1,3,2].map(i=>CARA[i]);
    ['Lunes','Martes','Miércoles','Jueves','Viernes'].forEach((t,i)=>{ const py=cy+i*fh, a=fh-4; els.push({t:'rect', x, y:py, w, h:a, r:5, stroke:'#111', lw:.6, fill:'#ffffff'}); els.push({t:'rect', x, y:py, w:34, h:a, r:5, stroke:'#111', lw:.6, fill:col(PASTEL[i])}); txt(els,t,x+17,py+a/2+2,14,{b:true,w:30});
      const s=Math.min((w-42)/6-3,a-16), p=(w-40)/6; l.forEach(([k],j)=>Dw(els,k,x+38+j*p+(p-s)/2,py+2.5,s)); txt(els,'Porque',x+39,py+a-4,11,{a:'left',b:true}); linea(els,x+55,py+a-3.2,x+w-5,py+a-3.2,.3,'#777'); }); } });

const CASOS=[['A Mateo no lo invitaron a jugar en el recreo.','Mateo'],['A Sol se le rompió el dibujo que estaba haciendo.','Sol'],['Hoy es el primer día de Nico en una escuela nueva.','Nico'],['Camila tiene que leer en voz alta frente al grupo.','Camila'],['A Bruno le salió la cuenta que tanto le costaba.','Bruno'],['A Vera le dijeron un apodo que no le gusta.','Vera'],['Tomás perdió en el partido y sus amigos festejan.','Tomás'],['Lola no encuentra a su gato.','Lola'],['Fede rompió sin querer algo de un compañero.','Fede'],['A Irene le dieron una sorpresa por su cumpleaños.','Irene'],['León escucha truenos y está oscuro.','León'],['Martina espera su turno hace mucho rato.','Martina'],['Un compañero se burla de Joel porque se equivocó.','Joel'],['Ema extraña a su abuela, que vive lejos.','Ema']];
def('emCasos',{ name:'¿Qué siente y qué puede hacer?', desc:'Situaciones de todos los días para ponerse en el lugar del otro.', noKey:true, groups:[], gen:()=>({ l:tomar(CASOS,poco()?2:3) }),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['leer','pensar'],'Leé cada situación. Rodeá lo que puede sentir y escribí qué harías. Puede haber más de una respuesta.'), fh=(y+h-cy)/d.l.length, l=[0,1,2,3,6,9].map(i=>CARA[i]);
    d.l.forEach(([t,n],i)=>{ const py=cy+i*fh, a=fh-4; els.push({t:'rect', x, y:py, w, h:a, r:5, stroke:'#111', lw:.6}); els.push({t:'rect', x, y:py, w, h:12, r:5, stroke:'#111', lw:.6, fill:col(PASTEL[(i*3+1)%8])}); txt(els,`${i+1}. ${t}`,x+5,py+7.8,13,{a:'left',b:true,w:w-10});
      const s=Math.min(a*.27,w/6-8), p=(w-6)/6; l.forEach(([k,q],j)=>{ Dw(els,k,x+3+j*p+(p-s)/2,py+14.5,s); txt(els,q,x+3+j*p+p/2,py+19+s,9.5,{w:p-1}); });
      const ry=py+24+s, z=(py+a-ry-5)/2; [`Si yo fuera ${n}, podría`,'Si yo estuviera ahí, le diría'].forEach((q,j)=>{ const ly=ry+z*j+6; txt(els,q,x+5,ly,11.5,{a:'left',b:true}); const m=measure(q,11.5,true)+3; linea(els,x+5+m,ly+1,x+w-5,ly+1,.3,'#777'); if (z>16) linea(els,x+5,ly+10,x+w-5,ly+10,.3,'#777'); }); }); } });

/* ---------- Calmarme ---------- */
function trazos(els,p,w,c){ for (let i=1;i<p.length;i++) { linea(els,p[i-1][0],p[i-1][1],p[i][0],p[i][1],w,c); els[els.length-1].fijo=true; } }
def('emRespiro',{ name:'Respirar con el dedo', desc:'Seguir una figura con el dedo mientras se respira despacio.', noKey:true, limpia:true, sinConsigna:true,
  groups:[uni('modo','Figura',[['estrella','Estrella'],['cuadrado','Cuadrado'],['montanas','Montañas']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ const cx=x+w/2, A=PINTAR()?'#333333':'#1e88e5', B=PINTAR()?'#bdbdbd':'#43a047', P=PINTAR()?'#888888':'#fb8c00', ley=(l,py)=>{ const p=w/l.length; l.forEach(([t,c],i)=>{ const q=x+p*i+p/2, m=measure(t,14,true)/2; els.push({t:'rect', x:q-m-9, y:py-4.6, w:6, h:6, r:3, fill:c, fijo:true}); txt(els,t,q,py,14,{b:true}); }); };
    txt(els,{estrella:'Pasá el dedo por la estrella. Al subir tomás aire, al bajar lo soltás.',cuadrado:'Recorré el cuadrado con el dedo y contá hasta cuatro en cada lado.',montanas:'Subí la montaña y tomá aire. Bajá despacio y soltalo.'}[d.m],cx,y+6,14,{w});
    if (d.m==='cuadrado'){ const s=Math.min(w-50,h-60), a=x+(w-s)/2, b=y+26; els.push({t:'rect', x:a, y:b, w:s, h:s, r:0, fill:col('#eef7ff')}); [[a,b+s,a,b,A],[a,b,a+s,b,P],[a+s,b,a+s,b+s,B],[a+s,b+s,a,b+s,PINTAR()?'#888888':'#8e24aa']].forEach(([p,q,r,t,c])=>{ linea(els,p,q,r,t,4,c); els[els.length-1].fijo=true; });
      const n=(t,px,py)=>{ txt(els,t,px,py,17,{b:true}); txt(els,'1 · 2 · 3 · 4',px,py+7,12,{c:'#555'}); }; txt(els,'Espero con el aire',cx,b+12,17,{b:true}); txt(els,'1 · 2 · 3 · 4',cx,b+19,12,{c:'#555'}); txt(els,'Espero sin aire',cx,b+s-15,17,{b:true}); txt(els,'1 · 2 · 3 · 4',cx,b+s-8,12,{c:'#555'}); n('Tomo aire',a+27,b+s*.4); n('Suelto el aire',a+s-29,b+s*.6);
      Dw(els,'e_calma',cx-13,b+s/2-13,26); els.push({t:'rect', x:a-5, y:b+s-5, w:10, h:10, r:5, fill:A}); txt(els,'Empiezo acá',a,b+s+11,12,{b:true}); return; }
    if (d.m==='montanas'){ const f=(h-30)/3; [5,4,3].forEach((n,j)=>{ const by=y+16+(j+1)*f-10, a=f-24, p=w/n; for (let i=0;i<n;i++){ const x0=x+i*p, s1=[], s2=[]; for (let k=0;k<=16;k++){ const t=k/16, al=a*(.5-.5*Math.cos(t*Math.PI)); s1.push([x0+t*p/2,by-al]); s2.push([x0+p-t*p/2,by-al]); } trazos(els,s1,2.6,A); trazos(els,s2,2.6,B); } if (j<2) txt(els,'Ahora otra vez, más tranquilo.'.replace('tranquilo','despacio'),cx,by+8,11,{c:'#555'}); }); ley([['Tomo aire',A],['Suelto el aire',B]],y+h-3); return; }
    const R=Math.min(w/2-4,(h-34)/1.85), r=R*.5, my=y+16+R, p=Array.from({length:10},(_,i)=>{ const q=i%2?r:R, g=(-90+i*36)*Math.PI/180; return [cx+q*Math.cos(g),my+q*Math.sin(g)]; });
    p.forEach((a,i)=>{ const b=p[(i+1)%10]; linea(els,a[0],a[1],b[0],b[1],4.2,i%2?A:B); els[els.length-1].fijo=true; }); Dw(els,'e_calma',cx-R*.26,my-R*.28,R*.52); ley([['Tomo aire',A],['Suelto el aire',B]],y+h-3); } });

const SENALES=['Me late fuerte el corazón','Aprieto las manos','Me dan ganas de llorar','Hablo muy fuerte','Me duele la panza','No quiero hablar'];
const CALMAS=['Respirar despacio','Tomar agua','Contar hasta diez','Dibujar o pintar','Ir a un lugar tranquilo','Contarle a alguien','Escuchar música','Moverme un rato'];
def('emPlan',{ name:'Mi plan para la calma', desc:'Reconocer las señales, elegir qué hacer y a quién pedir ayuda.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','marcar'],'Armá tu plan para cuando una emoción es muy grande.'), H=y+h-cy, B=(t,c,py,al)=>{ els.push({t:'rect', x, y:py, w, h:al-4, r:6, stroke:'#111', lw:.6, fill:col(c)}); txt(els,t,x+6,py+9,15,{a:'left',b:true}); };
    const casillas=(l,py,al)=>{ const f=Math.ceil(l.length/2), p=(al-28)/f; l.forEach((t,i)=>{ const qx=x+6+(i%2)*(w/2-3), qy=py+14+Math.floor(i/2)*p; els.push({t:'rect', x:qx, y:qy, w:6, h:6, r:1.2, stroke:'#111', lw:.5, fill:'#ffffff'}); txt(els,t,qx+9,qy+4.8,12.5,{a:'left',w:w/2-20}); }); const ly=py+al-9; txt(els,'Otra:',x+6,ly,12.5,{a:'left'}); linea(els,x+19,ly+1,x+w-6,ly+1,.3,'#777'); };
    const a=H*.34, b=H*.4, c=H-a-b; B('1. Me doy cuenta porque…','#ffd9d2',cy,a); casillas(SENALES,cy,a); B('2. Entonces puedo…','#cfe8ff',cy+a,b); casillas(CALMAS,cy+a,b); B('3. Puedo pedirle ayuda a…','#dff3d8',cy+a+b,c); const s=Math.min(c-10,36); Dw(els,'e_calma',x+w-s-4,cy+a+b+2,s); reng(els,x+6,cy+a+b+c-23,w-s-16,2,12); } });

const puntosCurva=k=>k>6?8:14;   // más puntos por curva cuando los pétalos son grandes
/* Mandala: anillos de pétalos iguales; cada vez sale uno distinto */
def('emMandala',{ name:'Mandalas para pintar', desc:'Un dibujo distinto cada vez, para pintar con calma.', noKey:true, limpia:true, sinConsigna:true,
  groups:[uni('nivel','Dibujo',[['facil','Fácil, con partes grandes'],['medio','Con más partes'],['dificil','Con muchos detalles']],'medio')],
  gen(sel){ const k={facil:4,medio:6,dificil:8}[sel.nivel]||6, n=uno(sel.nivel==='facil'?[6,8]:sel.nivel==='medio'?[8,10,12]:[12,14,16]), ult=[]; for (let i=0;i<k;i++){ let t; do t=uno(['petalo','punta','arco','gota','circulos','corazon']); while (t===ult[ult.length-1]); ult.push(t); } return { n, a:ult, frase:uno(['Pinto despacio y respiro.','Elijo los colores que me hacen bien.','No hay apuro.','Un color a la vez.']) }; },
  draw(els,d,x,y,w,h){ const cx=x+w/2, R=Math.min(w/2-2,(h-16)/2), cy=y+R+1, k=d.a.length, g=.5, pt=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)], aro=(r,l=g)=>trazos(els,Array.from({length:97},(_,i)=>pt(r,i*Math.PI/48)),l,'#111');   // con líneas: el círculo del PDF no es del todo redondo
    const r0=R*.13, paso=(R-r0)/k; aro(r0); aro(r0*.45); 
    d.a.forEach((t,j)=>{ const a=r0+j*paso, b=a+paso, m=(a+b)/2, n=d.n*(j>=k/2 && k>4?2:1), D0=Math.PI/n, off=j%2?D0:0, D=t==='punta'||t==='arco' ? D0 : Math.min(D0,.72*paso/m); aro(b,j===k-1?1:g);
      for (let i=0;i<n;i++){ const c=off+i*2*D0-Math.PI/2, S=puntosCurva(k);
        if (t==='circulos'){ const q=Math.min(paso*.4,m*Math.sin(D0)*.85), [px,py]=pt(m,c); els.push({t:'rect', x:px-q, y:py-q, w:2*q, h:2*q, r:q, stroke:'#111', lw:g}); if (q>3) els.push({t:'rect', x:px-q*.45, y:py-q*.45, w:q*.9, h:q*.9, r:q*.45, stroke:'#111', lw:g}); continue; }
        [-1,1].forEach(z=>{ const l=[]; for (let e=0;e<=S;e++){ const u=e/S; let r,an;
            if (t==='petalo'){ r=a+paso*u; an=D*Math.sin(u*Math.PI)*.92; } else if (t==='punta'){ r=a+paso*u; an=D*(1-u); } else if (t==='arco'){ r=a+paso*.92*Math.sin((1-u)*Math.PI/2); an=D*u; }
            else if (t==='gota'){ r=a+paso*u; an=D*.9*Math.sin(Math.PI*Math.pow(u,1.9)); } else { r=a+paso*(.06+.78*u+.16*Math.sin(u*Math.PI)); an=D*.88*Math.sin(Math.PI*Math.pow(u,.75))*(u<1?1:0); }
            l.push(pt(r,c+z*an)); } trazos(els,l,g,'#111');
          if (d.a.length<8 && (t==='petalo'||t==='gota')){ const q=[]; for (let e=0;e<=6;e++){ const u=e/6; q.push(pt(a+paso*(.25+.5*u),c+z*D*.42*Math.sin(u*Math.PI))); } trazos(els,q,g*.8,'#111'); } }); } });
    txt(els,d.frase,cx,y+h-3,15,{b:true,c:'#444'}); } });

def('emFrasco',{ name:'El frasco', desc:'Un frasco para guardar preocupaciones, alegrías o agradecimientos.', noKey:true,
  groups:[uni('modo','Para guardar',[['preocupa','Lo que me preocupa'],['alegrias','Momentos lindos'],['gracias','Cosas que agradezco'],['logros','Mis logros']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ const T={ preocupa:['Escribí o dibujá en el frasco lo que te preocupa. Ahí queda guardado.','Preocupaciones','¿A quién se lo puedo contar?'], alegrias:['Escribí o dibujá en el frasco los momentos lindos de la semana.','Momentos lindos','El que más me gustó fue'], gracias:['Escribí o dibujá en el frasco cosas que agradecés.','Gracias por…','Hoy le doy las gracias a'], logros:['Escribí o dibujá en el frasco cada cosa que lograste, aunque sea chiquita.','Mis logros','El que más me costó fue'] }[d.m]||[];
    const cy=y+consigna(els,x,y,w,[d.m==='preocupa'?'pensar':'alegre','escribir'],T[0]), s=Math.min(w*1.12,y+h-cy-14), bx=x+w/2-s/2, u=s/120; Dw(els,'x_frasco',bx,cy,s); txt(els,T[1],x+w/2,cy+35*u,19,{b:true,w:50*u}); for (let i=0;i<4;i++) linea(els,bx+31*u,cy+(56+i*15)*u,bx+91*u,cy+(56+i*15)*u,.3,'#8aa');
    txt(els,T[2],x,y+h-4,14,{a:'left',b:true}); linea(els,x+measure(T[2],14,true)+4,y+h-3,x+w,y+h-3,.35,'#777'); } });

/* ---------- Convivir ---------- */
def('emAcuerdo',{ name:'Arreglar un problema entre dos', desc:'Cada uno cuenta su parte y buscan una solución en conjunto.', noKey:true, limpia:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['hablar','escuchar'],'Primero habla una persona y la otra escucha. Después cambian. Al final, piensan una solución.'), a=(y+h-cy)*.58, cw=(w-6)/2, l=[1,2,3,6].map(i=>CARA[i]);
    ['#cfe8ff','#ffe3c2'].forEach((c,i)=>{ const px=x+i*(cw+6); els.push({t:'rect', x:px, y:cy, w:cw, h:a-5, r:6, stroke:'#111', lw:.6, fill:col(c)}); txt(els,'Me llamo',px+5,cy+9,13,{a:'left',b:true}); linea(els,px+27,cy+10,px+cw-5,cy+10,.3,'#777'); txt(els,'Lo que pasó fue…',px+5,cy+20,13,{a:'left',b:true}); const s=cw/4-5, z=cy+a-5-26-s-10; reng(els,px+5,cy+30,cw-10,Math.max(1,Math.floor((z-cy-30)/9)),9);
      txt(els,'Yo sentí…',px+5,z,13,{a:'left',b:true}); l.forEach(([k],j)=>Dw(els,k,px+3+j*(cw-6)/4+2,z+2.5,s)); txt(els,'Necesito que…',px+5,z+s+10,13,{a:'left',b:true}); linea(els,px+5,z+s+20,px+cw-5,z+s+20,.3,'#777'); });
    const by=cy+a, bh=y+h-by, s=Math.min(30,bh*.4); els.push({t:'rect', x, y:by, w, h:bh, r:6, stroke:'#111', lw:.6, fill:col('#dff3d8')}); Dw(els,'x_corazon',x+w-s-5,by+4,s); txt(els,'Llegamos a este acuerdo…',x+6,by+10,16,{a:'left',b:true}); reng(els,x+6,by+22,w-s-18,2,11); const n=Math.max(1,Math.floor((bh-22-22-22)/11)); reng(els,x+6,by+44,w-12,n,11); txt(els,'Firmas:',x+6,y+h-5,13,{a:'left',b:true}); linea(els,x+26,y+h-4,x+w/2-4,y+h-4,.3,'#777'); linea(els,x+w/2+4,y+h-4,x+w-6,y+h-4,.3,'#777'); } });

const MENSAJES=['Me gusta jugar con vos.','Tu risa contagia.','Gracias por ayudarme.','Aprendo mucho con vos.','Sos importante para el grupo.','Tus ideas son geniales.','Qué bueno que viniste hoy.','Podés contar conmigo.','Me gusta cómo explicás.','Te esforzaste un montón.','Con vos todo es más divertido.','Me encanta cómo dibujás.','Sabés escuchar muy bien.','Me hiciste sentir bien.','Qué valiente fuiste.','Gracias por compartir.'];
def('emMensajes',{ name:'Tarjetas con mensajes lindos', desc:'Para recortar y regalar a un compañero o una compañera.', noKey:true, limpia:true, sinConsigna:true,
  groups:[{ id:'propios', label:'Mensajes propios (opcional)', type:'texto', rows:4, placeholder:'Uno por renglón. Salen antes que los de la lista.', def:'' },uni('blanco','Tarjetas vacías para escribir',[['no','No'],['si','Las dos últimas']],'si')],
  hojas(sel,n){ const p=renglones(sel.propios).map(t=>t.slice(0,60)), l=[...p,...mez(MENSAJES)], q=sel.blanco==='si'?8:10; return Array.from({length:n},(_,i)=>Array.from({length:10},(_,j)=>j<q?l[(i*q+j)%l.length]:'')).map(z=>({ l:z })); },
  draw(els,d,x,y,w,h){ const cw=w/2, ch=h/5, D=['x_corazon','sol','flor','mariposa','x_arco','estrella','arbol','globo','x_sobre','girasol']; d.l.forEach((t,i)=>{ const px=x+(i%2)*cw, py=y+Math.floor(i/2)*ch, s=ch*.44; corte(els,px,py,cw,ch); els.push({t:'rect', x:px+3, y:py+3, w:cw-6, h:ch-6, r:5, stroke:'#111', lw:.6, fill:col(PASTEL[(i*3)%8])}); Dw(els,D[i],px+6,py+5,s);
      txt(els,'Para:',px+s+9,py+11,11,{a:'left',b:true}); linea(els,px+s+21,py+12,px+cw-8,py+12,.3,'#777'); if (t){ const L=wrapText(t,15,cw-s-20); L.slice(0,3).forEach((q,j)=>txt(els,q,px+s+9,py+21+j*6.4,15,{a:'left',b:true,w:cw-s-17})); } else reng(els,px+s+9,py+22,cw-s-17,2,8); txt(els,'De:',px+8,py+ch-7,11,{a:'left',b:true}); linea(els,px+17,py+ch-6,px+cw-8,py+ch-6,.3,'#777'); }); } });

def('emGracias',{ name:'Cartas de agradecimiento', desc:'Cartas cortas para dar las gracias a alguien de la escuela o de casa.', noKey:true, limpia:true, sinConsigna:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const ch=h/3; [['x_sobre','#ffd9e6','sol'],['x_corazon','#cfe8ff','flor'],['x_arco','#fff3b0','mariposa']].forEach(([k,c,o],i)=>{ const py=y+i*ch, a=ch-6, s=Math.min(a-8,46); corte(els,x,py,w,ch); els.push({t:'rect', x:x+3, y:py+3, w:w-6, h:a, r:7, stroke:'#111', lw:.7, fill:col(c)}); Dw(els,k,x+8,py+3+(a-s)/2,s); Dw(els,o,x+w-22,py+6,15);
      const tx=x+s+16, tw=w-s-24; txt(els,'¡Gracias!',tx,py+17,26,{a:'left',b:true}); [['Querido o querida',46],['Te agradezco por',42]].forEach(([t,m],j)=>{ const ly=py+30+j*12; txt(els,t,tx,ly,13,{a:'left'}); linea(els,tx+m-4,ly+1,tx+tw,ly+1,.3,'#777'); }); const ly=py+a-6; if (ly-(py+42)>18) linea(els,tx,py+53,tx+tw,py+53,.3,'#777'); txt(els,'Con cariño,',tx,ly,13,{a:'left'}); linea(els,tx+26,ly+1,tx+tw,ly+1,.3,'#777'); }); } });

/* ---------- Jugar en grupo ---------- */
const MISIONES=['Mostrala con todo el cuerpo, como una estatua.','Decí qué color tendría y por qué.','Contá algo que la hace aparecer.','Inventá un consejo para alguien que la siente.','Nombrá un cuento o una película donde aparezca.','Buscá a alguien que la haya sentido hoy.'];
def('emRueda',{ name:'La rueda de las emociones', desc:'Una rueda con flecha para recortar: girar y contar, o cumplir una misión.', noKey:true, limpia:true, sinConsigna:true, groups:[uni('modo','Se juega',[['contar','Girar y contar'],['misiones','Con un dado y misiones']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ const s=Math.min(w,h-(d.m==='misiones'?62:52)), bx=x+(w-s)/2, u=s/120; Dw(els,'x_rueda',bx,y,s); CARA.slice(0,8).forEach(([k,t],i)=>{ const a=(i*45-90)*Math.PI/180, r=39*u, q=19.5*u, px=bx+s/2+r*Math.cos(a), py=y+s/2+r*Math.sin(a); Dw(els,k,px-q/2,py-q/2-2.5*u,q); txt(els,t,px,py+q/2+.8*u,11.5,{b:true,w:30*u}); });
    const fy=y+s+6; if (d.m==='misiones'){ Dw(els,'x_flecha',x-5,fy+4,42); txt(els,'Girá la flecha, tirá el dado y cumplí la misión con esa emoción:',x+w/2,fy+2,12.5,{b:true,w}); const mx=x+36, mw=(w-36-3)/2, mh=(y+h-fy-6)/3;
      MISIONES.forEach((t,i)=>{ const px=mx+(i%2)*(mw+3), py=fy+6+Math.floor(i/2)*mh; els.push({t:'rect', x:px, y:py, w:mw, h:mh-2, r:3, stroke:'#111', lw:.5, fill:col(PASTEL[i])}); txt(els,String(i+1),px+6,py+mh/2+1,17,{b:true}); const L=wrapText(t,11.5,mw-16); L.forEach((q,j)=>txt(els,q,px+12,py+(mh-2)/2+1.5-(L.length-1)*2.4+j*4.8,11.5,{a:'left',w:mw-14})); }); return; }
    Dw(els,'x_flecha',x,fy,42); txt(els,'Cómo se usa',x+48,fy+7,14,{a:'left',b:true}); ['1. Recortar la rueda y la flecha.','2. Unirlas en el centro con un broche.','3. Girar y contar: «Sentí esto cuando…».'].forEach((t,i)=>txt(els,t,x+48,fy+16+i*8,13,{a:'left',w:w-50})); } });

const DADO={ caras:CARA.slice(0,6).map(([k,t])=>[k,t]), contar:[['e_alegria','Contá algo que te hizo reír'],['e_tristeza','¿Qué te consuela?'],['e_enojo','¿Qué hacés cuando te enojás?'],['e_miedo','Contá un miedo que venciste'],['e_carino','Nombrá a alguien que querés'],['e_orgullo','¿Qué te sale muy bien?']], calma:[['e_calma','Respirá tres veces'],['x_corazon','Date un abrazo'],['sol','Estirate bien alto'],['x_arco','Pensá en un lugar lindo'],['globo','Inflá un globo imaginario'],['mariposa','Mové los brazos despacio']] };
def('emDado',{ name:'El dado de las emociones', desc:'Un dado para armar: con emociones, para contar o para calmarse.', noKey:true, limpia:true, sinConsigna:true, groups:[uni('modo','Dado',[['caras','Con las emociones'],['contar','Para contar'],['calma','Para calmarse']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ const t=9, s=Math.min((w-2*t)/3,(h-2*t-6)/4), ox=x+w/2-1.5*s, oy=y+t, P=[[1,0],[0,1],[1,1],[2,1],[1,2],[1,3]], sol=(px,py,a,b)=>{ els.push({t:'rect', x:px, y:py, w:a, h:b, r:1.5, stroke:'#999', lw:.35, fill:'#f3f3f3'}); };
    sol(ox+s+3,oy-t,s-6,t); [0,2].forEach(c=>{ sol(ox+c*s+3,oy+s-t,s-6,t); sol(ox+c*s+3,oy+2*s,s-6,t); }); sol(ox+s-t,oy+3*s+3,t,s-6); sol(ox+2*s,oy+3*s+3,t,s-6);
    (DADO[d.m]||DADO.caras).forEach(([k,q],i)=>{ const px=ox+P[i][0]*s, py=oy+P[i][1]*s, L=wrapText(q,13,s-6), g=s-12-L.length*5.4; els.push({t:'rect', x:px, y:py, w:s, h:s, r:0, stroke:'#111', lw:.7, fill:col(PASTEL[[0,1,2,4,5,3][i]])}); Dw(els,k,px+(s-g)/2,py+4,g); L.forEach((z,j)=>txt(els,z,px+s/2,py+g+10+j*5.4,13,{b:true,w:s-5})); });
    txt(els,'Recortar, doblar',ox-2+s*.5,oy+3.2*s,12,{c:'#555',w:s-8}); txt(els,'y pegar las',ox-2+s*.5,oy+3.2*s+5.5,12,{c:'#555',w:s-8}); txt(els,'pestañas grises.',ox-2+s*.5,oy+3.2*s+11,12,{c:'#555',w:s-8}); } });

const RETOS=['Respirá hondo tres veces','Decile algo lindo a alguien','Avanzá 2 casillas','Hacé reír al grupo','Volvé 1 casilla','Contá algo que te sale bien','Chocá los cinco','Nombrá tres cosas que te gustan','Tirá otra vez','Dá las gracias a alguien','Imitá una cara y que adivinen','Contá un lindo recuerdo'];
def('emJuego',{ name:'El camino de las emociones', desc:'Un tablero para jugar con un dado y conversar sobre lo que sentimos.', noKey:true, limpia:true, sinConsigna:true, groups:[], gen(){ const c=mez(CARA), r=mez(RETOS); return { l:Array.from({length:22},(_,i)=>i%2?['r',r[(i>>1)%r.length]]:['c',...c[(i>>1)%c.length]]) }; },
  draw(els,d,x,y,w,h){ const c=4, f=6, al=h-24, cw=w/c, ch=al/f, p=i=>{ const r=Math.floor(i/c), k=i%c; return [x+(r%2?c-1-k:k)*cw,y+r*ch]; }, m=2.2;
    for (let i=1;i<24;i++){ const a=p(i-1), b=p(i); els.push({t:'line', x1:a[0]+cw/2, y1:a[1]+ch/2, x2:b[0]+cw/2, y2:b[1]+ch/2, w:7, c:'#ffd08a'}); }
    for (let i=0;i<24;i++){ const [a,b]=p(i), W2=cw-2*m, H2=ch-2*m, fin=i===0||i===23; els.push({t:'rect', x:a+m, y:b+m, w:W2, h:H2, r:5, stroke:'#111', lw:.7, fill:col(fin?FUERTE[0]:PASTEL[(i*3)%8])}); const cx=a+cw/2;
      if (fin){ Dw(els,i?'x_arco':'x_corazon',cx-H2*.27,b+m+2,H2*.54); txt(els,i?'¡Llegada!':'Salida',cx,b+ch-m-4,15,{b:true,w:W2-4}); continue; }
      txt(els,String(i),a+m+3,b+m+5.5,10,{a:'left',b:true}); const e=d.l[i-1];
      if (e[0]==='c'){ const s=H2*.6; Dw(els,e[1],cx-s/2,b+m+2.5,s); txt(els,e[2],cx,b+ch-m-3.5,12,{b:true,w:W2-3}); } else { const L=wrapText(e[1],12,W2-6); L.forEach((t,j)=>txt(els,t,cx,b+ch/2+2-(L.length-1)*2.6+j*5.2,12,{b:true,w:W2-3})); } }
    const by=y+h-21; txt(els,'Cómo se juega',x,by+5,13,{a:'left',b:true}); parrafo(els,'Tirá el dado y avanzá. Si caés en una emoción, contá cuándo la sentiste. Si caés en un reto, hacelo. Si no querés contar algo, podés decir «paso». Gana todo el grupo cuando llega la última ficha.',x,by+10.5,w,11.5); } });

def('emMemoria',{ name:'Memotest de emociones', desc:'Cartas para recortar, con catorce emociones para elegir.', noKey:true, limpia:true, sinConsigna:true, groups:[uni('par','Los pares son',[['palabra','Dibujo y palabra'],['igual','Dos dibujos iguales'],['cartas','Sin pares: una carta de cada una']]),{ id:'cuales', label:'Emociones (hasta 10 por hoja)', type:'multi', options:CARA.map(([v,t])=>({v,t})), def:CARA.slice(0,10).map(c=>c[0]) }],
  gen(sel){ const m=CARA.map(([k,t],i)=>[k,t,i]).filter(c=>(sel.cuales||[]).includes(c[0])), l=m.length?m:CARA.slice(0,10).map(([k,t],i)=>[k,t,i]); if (sel.par==='cartas') return { cartas:true, l:l.map(([k,t,i])=>[k,t,i,1]) }; return ({ l:mez(l.slice(0,10).flatMap(([k,t,i])=>[[k,t,i,1],[k,t,i,sel.par==='igual'?1:0]])) }); },
  draw(els,d,x,y,w,h){ const c=d.cartas?3:4, f=5, cw=w/c, ch=h/f; d.l.forEach(([k,t,i,di],j)=>{ const px=x+(j%c)*cw, py=y+Math.floor(j/c)*ch; corte(els,px,py,cw,ch); els.push({t:'rect', x:px+2.5, y:py+2.5, w:cw-5, h:ch-5, r:5, stroke:'#111', lw:.6, fill:tono(i)}); const s=Math.min(cw-12,ch-(d.cartas?17:12)); if (di){ Dw(els,k,px+(cw-s)/2,py+(d.cartas?5:(ch-s)/2),s); if (d.cartas) txt(els,t,px+cw/2,py+ch-5.5,15,{b:true,w:cw-10}); } else txt(els,t,px+cw/2,py+ch/2+2.4,19,{b:true,w:cw-10}); }); } });

/* Orden de la sección: temas y hojas (con las que ya estaban en Apoyos) */
APOYOS.EMOCIONES=[
  ['Reconocer lo que siento','apEmociones emDiccionario emCaras emCuerpo emDiario emClima emCasos'],
  ['Calmarme','apSiento apCalma emRespiro emPlan emGlobo emRincon'],
  ['Miedos y preocupaciones','emMiedo emPasos emManos emTamano emFrasco'],
  ['Confiar en mí','emSuper emFlor emTodavia emError apAuto'],
  ['Medallas y logros','emMedallas emPulseras emLogros'],
  ['Convivir','emAcuerdo emLimites emAmistad emBroma emRed emMensajes emGracias apSociales'],
  ['Familia, cambios y despedidas','emCuidan emCambio emRecuerdos'],
  ['Para todo el grupo','emLlegamos emRonda emJuego emRueda emDado emMemoria'],
];
})();
