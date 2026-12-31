/* =========================================================
   Hojas para acompañar un cuaderno de lectura y escritura de 1.º: palabras parecidas, la que no va, quién lo dijo,
   lo mismo que decir, conectores, corregir un texto, tapa del libro, álbum de palabras y letra cursiva.
   Todos los textos, títulos y personajes se escribieron para esta app.
   Se usa lo que define index.html; `registrar()` se llama una vez, antes de armar las materias.
   ========================================================= */
window.LECTOESCRITURA=(()=>{
/* ---------- Letra cursiva ----------
   Playwrite Chile (TypeTogether, The Playwrite Project), licencia SIL Open Font 1.1: letra-cursiva.woff2.
   Sus letras se enlazan solas en el navegador; el PDF no sabe hacerlo, así que ahí cada palabra entra ya dibujada. */
const CURSIVA='cursiva', FAMILIA='Cursiva Hojas', LAPIZ=document.createElement('canvas').getContext('2d');
const ALTO=1.16, MEDIO=.52, COLA=.66;   // alto de una «l», de una «a» y cola de una «g», según el tamaño de la letra
let lista=false;
const cargar=()=>{ const f=new FontFace(FAMILIA,'url(letra-cursiva.woff2)'); return f.load().then(x=>{ document.fonts.add(x); lista=true; }).catch(()=>{}); };
const espera=cargar();
const enMm=s=>s*.3528;
const ancho=(str,s)=>{ LAPIZ.font=`100px '${FAMILIA}'`; return LAPIZ.measureText(String(str)).width/100*enMm(s); };
const dibujadas={};
/* Una palabra como imagen con fondo transparente, para el PDF */
function imagen(e){
  const clave=[e.str,e.s.toFixed(2),e.c].join('|');
  if (!dibujadas[clave]){
    const px=enMm(e.s)*14, aire=px*.2, lz=document.createElement('canvas'), k=lz.getContext('2d');   // unos 350 puntos por pulgada
    lz.width=Math.ceil(ancho(e.str,e.s)*14+2*aire); lz.height=Math.ceil(px*2.4);
    k.font=`${px}px '${FAMILIA}'`; k.fillStyle=e.c||'#111111'; k.fillText(String(e.str),aire,px*1.5);
    dibujadas[clave]={ url:lz.toDataURL('image/png'), aire:aire/14, base:px*1.5/14, w:lz.width/14, h:lz.height/14, clave:'cur'+Object.keys(dibujadas).length };
  }
  return dibujadas[clave];
}
function alPDF(doc,e){
  const g=imagen(e), w=ancho(e.str,e.s), x=e.a==='center' ? e.x-w/2 : e.a==='right' ? e.x-w : e.x;
  doc.addImage(g.url,'PNG',x-g.aire,e.y-g.base,g.w,g.h,g.clave,'FAST');
}
/* Renglón a la medida de la cursiva: `u` es el alto de una «a». Devuelve el piso, donde se apoya la letra. */
function renglon(els,x,y,w,u){
  const alto=u*ALTO/MEDIO, cola=u*COLA/MEDIO, piso=y+alto;
  [[y,'#aaa',.25],[piso-u,'#bbb',.25,true],[piso,'#555',.45],[piso+cola,'#aaa',.25]].forEach(([yy,c,lw,dash])=>els.push({t:'line', x1:x, y1:yy, x2:x+w, y2:yy, w:lw, c, dash:!!dash}));
  return piso;
}
const altoRenglon=u=>u*(ALTO+COLA)/MEDIO;
const tamDe=u=>u/MEDIO/.3528;
const cursiva=(els,str,x,y,u,c)=>els.push({t:'text', f:CURSIVA, x, y, s:tamDe(u), str, c:c||'#111111'});

/* ---------- Palabras que se confunden: dibujo → sus parecidas ---------- */
const PARECIDAS={}, NOMBRES={ arbol:'árbol', sandia:'sandía', pajaro:'pájaro', lapiz:'lápiz', avion:'avión', jabon:'jabón', leon:'león', raton:'ratón', nandu:'ñandú', arana:'araña', montana:'montaña', iman:'imán' };
`sol:sal,gol luna:lana,cuna nube:sube,nuca rosa:ropa,risa casa:cara,caja mesa:misa,meta silla:villa,sello cama:cana,rama cuna:luna,cuña taza:tapa,tiza vaso:paso,beso llave:lleve,nave libro:litro,libre
zapato:pato,zapallo bota:boca,bote pelota:pelusa,peluca barco:banco,charco manzana:mañana,montaña pera:perra,pena uva:uña,una naranja:naranjo,granja queso:beso,hueso perro:pero,cerro gato:pato,gasto pez:vez,pan
pato:pasto,palo sapo:saco,sopa oso:ojo,uso vaca:vara,saca mono:mano,moño dado:dedo,lado foca:roca,boca globo:lobo,robo gallina:galleta,cortina jabon:jamón,cajón leon:melón,peón raton:botón,latón tren:tres,bien
ojo:oso,hoja huevo:nuevo,hueso nido:nudo,nada pan:par,van escoba:escapa,esposa hormiga:barriga,amiga zorro:gorro,zurdo helado:pelado,helada conejo:consejo,cangrejo avion:camión,aviso auto:acto,alto flor:flan,color playa:plaza,raya oveja:oreja,abeja abeja:almeja,oveja tortuga:tortura,lechuga`
  .split(/\s+/).forEach(t=>{ const [id,l]=t.split(':'); PARECIDAS[id]=l.split(','); });
const nombreDib=id=>NOMBRES[id]||id;

/* ---------- La que no va: palabras con dibujo y sus sílabas ---------- */
const MAS='le-ón:leon ra-tón:raton ja-bón:jabon ga-lli-na he-la-do da-do glo-bo es-co-ba hor-mi-ga ji-ra-fa gui-ta-rra to-ma-te ni-do pan fru-ti-lla zo-rro za-na-ho-ria o-ru-ga fo-ca o-ve-ja co-ne-jo tor-tu-ga a-ra-ña:arana mon-ta-ña:montana po-lli-to e-le-fan-te tren hue-vo'
  .split(' ').map(t=>{ const [p,id]=t.split(':'), sil=p.split('-'), pal=sil.join(''); return { id:id||pal, sil, pal, n:sil.length }; });
const conDibujo=()=>[...DIBS,...MAS.filter(d=>!DIBP[d.id])];
/* La ñ no suena como la n: «montaña» no rima con «banana» */
const rimaFina=d=>{ const r=rimaDe(d), k=d.pal.lastIndexOf('ñ'); return k<0 ? r : r.replace('n','ñ'); };
const ultimaVocal=d=>(sinTilde(d.pal).match(/[aeiou]/g)||['']).pop();

/* ---------- ¿Quién lo dijo? ---------- */
const HISTORIAS=[
  { t:'El globo en la rama', x:'El globo rojo de Mono quedó atrapado en una rama muy alta. Elefante estiró la trompa, pero no llegó. Oruga quiso trepar, aunque iba despacito. Entonces Pájaro voló hasta la rama, tomó el hilo con el pico y lo bajó.',
    p:[['Mono','mono'],['Elefante','elefante'],['Oruga','oruga'],['Pájaro','pajaro']], g:[['¡Se me escapó mi globo rojo!',0],['Mi trompa es larga, pero no llego.',1],['Yo trepo, pero voy despacito.',2],['Volé hasta la rama y tomé el hilo.',3]] },
  { t:'La sopa de Gallina', x:'Gallina preparó una sopa de zanahorias. Conejo trajo las zanahorias de su huerta. Vaca trajo los platos. Oso llegó último y con mucha hambre: ¡se tomó tres platos! Por suerte, Gallina había hecho una olla enorme.',
    p:[['Gallina','gallina'],['Conejo','conejo'],['Vaca','vaca'],['Oso','oso']], g:[['Hice una olla enorme de sopa.',0],['Las zanahorias son de mi huerta.',1],['Acá están los platos para todos.',2],['Llegué tarde, ¡y tomé tres platos!',3]] },
  { t:'La carrera del arroyo', x:'Tortuga, Conejo y Pato hicieron una carrera hasta el árbol. Conejo salió primero, pero se paró a dormir la siesta. Pato cruzó el arroyo nadando. Tortuga caminó sin parar y llegó antes que todos. Perro miraba con su bandera y anunció a la ganadora.',
    p:[['Tortuga','tortuga'],['Conejo','conejo'],['Pato','pato'],['Perro','perro']], g:[['Caminé sin parar y gané.',0],['¡Uy, me quedé dormido!',1],['Yo crucé el arroyo nadando.',2],['¡Atención! Ya tenemos ganadora.',3]] },
  { t:'Una noche ruidosa', x:'Oveja no podía dormir. Gato cantaba en el techo, y Ratón roía una nuez. Oveja les pidió silencio, pero no la escucharon. Entonces León abrió un ojo y soltó un rugido. Desde ese momento, nadie hizo más ruido.',
    p:[['Oveja','oveja'],['Gato','gato'],['Ratón','raton'],['León','leon']], g:[['Por favor, quiero dormir.',0],['Estoy cantando en el techo.',1],['¡Qué rica es esta nuez!',2],['Con un rugido los hice callar.',3]] },
  { t:'El paraguas de Hormiga', x:'Empezó a llover en el jardín. Hormiga abrió su paraguas verde. Abeja pidió un lugar, porque con las alas mojadas no puede volar. Sapo, en cambio, saltó a un charco: a él le encanta la lluvia. Mariposa se escondió debajo de una flor.',
    p:[['Hormiga','hormiga'],['Abeja','abeja'],['Sapo','sapo'],['Mariposa','mariposa']], g:[['Mi paraguas es verde.',0],['Con las alas mojadas no vuelo.',1],['¡Qué lindo es saltar en los charcos!',2],['Me escondí debajo de una flor.',3]] },
];

/* ---------- Es lo mismo que decir: [oración, lo mismo, otra, otra] ---------- */
const MISMO=[
  ['El perro es muy veloz.','El perro corre rápido.','El perro está cansado.','El perro come mucho.'],
  ['Ana está contenta.','Ana está feliz.','Ana está enojada.','Ana está dormida.'],
  ['La caja está vacía.','La caja no tiene nada.','La caja está llena.','La caja es pesada.'],
  ['Hoy no hay clase.','Hoy la escuela está cerrada.','Hoy llegamos tarde a clase.','Hoy la clase es corta.'],
  ['El gato se subió al techo.','El gato está arriba de la casa.','El gato está debajo de la cama.','El gato bajó del árbol.'],
  ['Empezó a llover.','Caen gotas del cielo.','Salió el sol.','Paró la lluvia.'],
  ['Tomás terminó la tarea.','Tomás ya hizo la tarea.','Tomás perdió la tarea.','Tomás empieza la tarea.'],
  ['La sopa está hirviendo.','La sopa está muy caliente.','La sopa está fría.','La sopa está salada.'],
  ['Mi hermano es menor que yo.','Yo soy más grande que mi hermano.','Mi hermano es más alto que yo.','Mi hermano y yo tenemos la misma edad.'],
  ['El pájaro huyó.','El pájaro se escapó.','El pájaro cantó.','El pájaro volvió.'],
  ['La abuela relata un cuento.','La abuela cuenta un cuento.','La abuela compra un cuento.','La abuela olvidó el cuento.'],
  ['Se hizo de noche.','Está oscuro.','Es mediodía.','Está nublado.'],
  ['El oso tiene mucha hambre.','El oso quiere comer.','El oso ya comió.','El oso quiere dormir.'],
  ['La niña halló una moneda.','La niña encontró una moneda.','La niña gastó una moneda.','La niña perdió una moneda.'],
  ['Todos se rieron menos Luis.','Luis no se rio.','Solo Luis se rio.','Luis hizo reír a todos.'],
  ['El ratón le teme al gato.','El ratón le tiene miedo al gato.','El gato le teme al ratón.','El ratón es amigo del gato.'],
  ['Falta poco para el recreo.','Pronto es el recreo.','El recreo ya terminó.','Hoy no hay recreo.'],
  ['La tortuga es lenta.','La tortuga camina despacio.','La tortuga corre mucho.','La tortuga es pequeña.'],
  ['Llegué último.','Todos llegaron antes que yo.','Llegué antes que todos.','Nadie llegó.'],
  ['El río creció.','El río tiene más agua.','El río se secó.','El río está limpio.'],
  ['Es un perro obediente.','El perro hace caso.','El perro ladra mucho.','El perro se escapa siempre.'],
  ['Compré una docena de huevos.','Compré doce huevos.','Compré dos huevos.','Compré diez huevos.'],
];

/* ---------- Conectores: [antes del hueco, después, el que va, los que no van] ---------- */
const FRASES=[
  ['Llevo el paraguas','va a llover.','porque','para como'],['Tengo sueño','me acosté tarde.','porque','para como'],['El perro ladra','escuchó un ruido.','porque','para como'],['Ana está feliz','hoy es su cumpleaños.','porque','para como'],['No fui a la escuela','estaba enfermo.','porque','para como'],['El gato está contento','comió pescado.','porque','para como'],
  ['Me lavo los dientes','termino de comer.','cuando','para como'],['Vamos a salir al patio','suene el timbre.','cuando','para como'],['Voy a jugar','termine la tarea.','cuando','para como'],['Te presto el libro','lo termine de leer.','cuando','para como'],['Iremos a la playa','llegue el verano.','cuando','para como'],
  ['El conejo es blanco','la nieve.','como','porque cuando'],['Mi hermano nada','un pez.','como','porque cuando'],['Lucía canta','un pájaro.','como','porque cuando'],['La luna es redonda','una pelota.','como','porque cuando'],['El león es fuerte','un oso.','como','porque cuando'],['Tengo las manos frías','el hielo.','como','porque cuando'],
  ['Uso el lápiz','escribir.','para','cuando como'],['Compré harina','hacer una torta.','para','cuando como'],['Abro la ventana','que entre aire.','para','cuando porque'],['El pájaro junta ramitas','hacer su nido.','para','cuando como'],['Riego la planta','que crezca.','para','cuando porque'],['Me pongo las botas','saltar en los charcos.','para','cuando como'],
  ['Quiero jugar,','está lloviendo.','pero','para como'],['La torta es chica,','muy rica.','pero','para como'],['La tortuga es lenta,','llegó primera.','pero','para como'],['Busqué mi goma,','no la encontré.','pero','para como'],
];
const SEGUIR={ porque:['Estoy contento','El bebé llora','Me gusta la escuela','La niña corre'], cuando:['Me pongo contento','Me lavo las manos','Tengo miedo','Usamos abrigo'], como:['Soy fuerte','La nube es blanca','Mi amiga salta','La noche es oscura'], para:['Tengo una mochila','Usamos la tijera','La maestra trajo libros','Junté muchas piedras'], pero:['Tengo hambre,','Mi perro es chiquito,','Quise treparme al árbol,','El cuento es largo,'] };

/* ---------- Corregimos entre todos ---------- */
const TEXTOS=[
  { q:'repite', t:'El caracol', x:'El caracol vive en el jardín. El caracol lleva su casa en la espalda. El caracol sale cuando llueve. El caracol come hojas verdes.', ay:['él','este animal','también','además'], ok:'El caracol vive en el jardín y lleva su casa en la espalda. Sale cuando llueve. Este animal come hojas verdes.' },
  { q:'repite', t:'Mi perra Luna', x:'Mi perra se llama Luna. Luna es marrón. Luna tiene las orejas largas. Luna duerme en el patio. A Luna le gusta correr.', ay:['ella','mi mascota','también','además'], ok:'Mi perra se llama Luna. Es marrón y tiene las orejas largas. Duerme en el patio. A mi mascota también le gusta correr.' },
  { q:'repite', t:'Las abejas', x:'Las abejas vuelan de flor en flor. Las abejas juntan néctar. Las abejas hacen miel con el néctar. Las abejas viven en una colmena.', ay:['ellas','estos insectos','también','después'], ok:'Las abejas vuelan de flor en flor y juntan néctar. Con él hacen miel. Estos insectos viven en una colmena.' },
  { q:'entonces', t:'El paseo', x:'Fuimos a la playa y entonces hicimos un castillo y entonces vino una ola y entonces se rompió el castillo y entonces hicimos otro.', ay:['primero','después','de pronto','al final'], ok:'Fuimos a la playa. Primero hicimos un castillo. De pronto vino una ola y lo rompió. Al final hicimos otro.' },
  { q:'entonces', t:'La torta', x:'Rompimos los huevos y después pusimos la harina y después batimos todo y después fue al horno y después la comimos.', ay:['primero','luego','más tarde','al final'], ok:'Primero rompimos los huevos. Luego pusimos la harina y batimos todo. Más tarde fue al horno. Al final la comimos.' },
  { q:'entonces', t:'El gato perdido', x:'El gato se escapó y entonces lo buscamos en el patio y entonces miramos en la calle y entonces lo encontramos en la cama.', ay:['primero','después','por suerte','al final'], ok:'El gato se escapó. Primero lo buscamos en el patio. Después miramos en la calle. Al final lo encontramos en la cama.' },
  { q:'mayus', t:'La plaza', x:'mi primo se llama bruno vamos juntos a la plaza él se hamaca muy alto yo juego en la arena', ay:['mayúscula al empezar','mayúscula en los nombres','punto al final'], ok:'Mi primo se llama Bruno. Vamos juntos a la plaza. Él se hamaca muy alto. Yo juego en la arena.' },
  { q:'mayus', t:'La huerta', x:'en la escuela tenemos una huerta sembramos lechuga y tomate la maestra carmen trajo una regadera las plantas ya crecieron', ay:['mayúscula al empezar','mayúscula en los nombres','punto al final'], ok:'En la escuela tenemos una huerta. Sembramos lechuga y tomate. La maestra Carmen trajo una regadera. Las plantas ya crecieron.' },
  { q:'mayus', t:'El viaje', x:'el sábado fuimos a salto en ómnibus mi hermana julia miró por la ventana vimos vacas y ovejas llegamos de noche', ay:['mayúscula al empezar','mayúscula en los nombres','punto al final'], ok:'El sábado fuimos a Salto en ómnibus. Mi hermana Julia miró por la ventana. Vimos vacas y ovejas. Llegamos de noche.' },
];
const TITULOS=[
  ['El dragón que tosía burbujas','El dragón que comía burbujas','El dragón que tosía barriletes','El ratón que tosía burbujas'],
  ['La luna perdió un zapato','La luna perdió un sombrero','La cuna perdió un zapato','La luna compró un zapato'],
  ['Una ballena en la bañera','Una ballena en la heladera','Una botella en la bañera','Una ballena en la bandera'],
  ['El barco de papel azul','El banco de papel azul','El barco de pastel azul','El barco de papel rojo'],
  ['La abuela que volaba','La abuela que bailaba','La abeja que volaba','La abuela que lavaba'],
  ['El monstruo tenía sueño','El monstruo tenía suerte','El maestro tenía sueño','El monstruo tenía un sueño'],
];
const ORACIONES=['Mi perro corre por el patio.','La luna sale de noche.','El gato duerme en la silla.','Me gusta leer cuentos.','Vamos juntos a la escuela.','El sapo salta en el agua.','La abuela hizo una torta.','Hoy jugamos en el recreo.'];

/* ---------- Ayudas de dibujo ---------- */
const consigna=(els,x,y,w,str)=>{ const L=wrapText(str,FSB,w); L.forEach((l,j)=>els.push({t:'text', x, y:y+j*LHB, s:FSB, b:true, str:l})); return y+(L.length-1)*LHB; };
/* Una palabra en su recuadro; marcada, si es la respuesta */
function ficha(els,x,y,w,h,txt,marca,s=15){
  els.push({t:'rect', x, y, w, h, r:2.4, stroke:marca?RED:'#1b1b1b', lw:marca?1:.5, fill:marca?CLARO_R:'#ffffff'});
  els.push({t:'text', x:x+w/2, y:y+h/2+s*.125, s:Math.min(s,s*(w-3)/Math.max(1,measure(txt,s,true))), a:'center', b:true, c:marca?RED:'#111', str:txt});
}
const tacha=(els,x,y,t)=>[[x,y,x+t,y+t],[x+t,y,x,y+t]].forEach(([a,b,c,d])=>els.push({t:'line', x1:a, y1:b, x2:c, y2:d, w:1, c:RED, red:true}));
/* Globo de diálogo con la punta hacia abajo, hacia la izquierda o hacia la derecha */
function globo(els,x,y,w,h,txt,s=12.5){
  const L=wrapText(txt,s,w-8), al=s*.3528*1.3;
  els.push({t:'poly', x:x+8, y:y+h-1, w:9, h:7, pts:[[0,0],[1,0],[.05,1]], fill:colorDib(DISENO.pal()[1]), stroke:'#1b1b1b', lw:.5});
  els.push({t:'rect', x, y, w, h, r:5, fill:colorDib(DISENO.pal()[1]), stroke:'#1b1b1b', lw:.5});
  els.push({t:'poly', x:x+8.35, y:y+h-1.1, w:7.6, h:1.42, pts:[[0,0],[1,0],[1,1],[0,1]], fill:colorDib(DISENO.pal()[1])});
  L.forEach((l,j)=>els.push({t:'text', x:x+w/2, y:y+h/2-(L.length-1)*al/2+j*al+s*.12, s, a:'center', str:l}));
}
const nombrePropio=n=>String(n||'').split(',').reverse().join(' ').replace(/\s+/g,' ').trim();
const primerNombre=n=>nombrePropio(n).split(' ')[0]||'';
const conMayus=t=>t[0].toUpperCase()+t.slice(1);
const letraInicial=t=>{ const c=t[0].toLowerCase(); return c==='ñ' ? c : sinTilde(c); };
const renglones=(els,x,y,w,n,paso)=>{ for (let k=1;k<=n;k++) lineaEsc(els,x,x+w,y+k*paso,'#888'); };

function registrar(){
  const NUEVAS=[['palParecidas','Palabras que se confunden'],['laQueNoVa','La que no va'],['quienDijo','¿Quién lo dijo?'],['loMismo','Es lo mismo que decir'],['conectores','Conectores'],['corregimos','Corregimos entre todos'],['tapaLibro','Tapa del libro'],['albumPal','Álbum de palabras'],['cursiva','Letra cursiva']];
  CATALOG.find(a=>a.items.some(i=>i.id==='fonologica')).items.push(...NUEVAS.map(([id,name])=>({ id, name, ready:true })));
  const NIV=[{v:'facil',t:'Fácil'},{v:'dificil',t:'Más difícil'}];
  Object.assign(ACTIVITIES,{
    palParecidas:{ title:'Palabras que se confunden', consigna:'Mirá el dibujo. Rodeá su nombre.', single:true, cols:1, count:CNT('Cantidad de dibujos',[4,5,6,8],6), groups:[
      { id:'nivel', label:'Dificultad', type:'single', options:[{v:'facil',t:'Fácil (una palabra parecida)'},{v:'dificil',t:'Más difícil (dos palabras parecidas)'}], def:'dificil' },
      { id:'copiar', label:'Renglón para copiar la palabra', type:'single', options:SINO, def:'si' } ] },
    laQueNoVa:{ title:'La que no va', consigna:'Decí las palabras en voz alta. Tachá la que no va.', single:true, cols:1, count:CNT('Cantidad de ejercicios',[3,4,5,6],4), groups:[
      { id:'tipo', label:'Por qué no va', type:'multi', options:[{v:'rimas',t:'No rima con las otras'},{v:'silabas',t:'Tiene otra cantidad de sílabas'}], def:['rimas'] },
      { id:'nombres', label:'Debajo de cada dibujo', type:'single', options:[{v:'ver',t:'Su nombre escrito'},{v:'escribir',t:'Un renglón para escribir el nombre'},{v:'nada',t:'Nada (se trabaja de forma oral)'}], def:'ver' },
      { id:'nivel', label:'Dificultad', type:'single', options:NIV, def:'facil' } ] },
    quienDijo:{ title:'¿Quién lo dijo?', consigna:'Leé el cuento y los globos.', single:true, cols:1, count:CNT('Cantidad de cuentos (uno por hoja)',[1,2,3,4,5],1), groups:[
      { id:'cuento', label:'Cuento', type:'single', options:[{v:'azar',t:'Cualquiera (cambia con el botón)'},...HISTORIAS.map((h,i)=>({ v:String(i), t:h.t }))], def:'azar' },
      { id:'modo', label:'Cómo se responde', type:'single', options:[{v:'unir',t:'Unir cada globo con su personaje'},{v:'escribir',t:'Escribir el nombre del personaje'}], def:'escribir' } ] },
    loMismo:{ title:'Es lo mismo que decir', consigna:'Leé la oración. Marcá la que quiere decir lo mismo.', single:true, cols:1, count:CNT('Cantidad de oraciones',[3,4,5,6],4), groups:[
      { id:'nivel', label:'Dificultad', type:'single', options:[{v:'facil',t:'Fácil (dos para elegir)'},{v:'dificil',t:'Más difícil (tres para elegir)'}], def:'facil' } ] },
    conectores:{ title:'Unimos ideas', consigna:'Leé la oración entera antes de elegir.', single:true, cols:1, count:CNT('Cantidad de oraciones',[4,5,6,8,10],6), groups:[
      { id:'con', label:'Palabras que se trabajan', type:'multi', options:['porque','cuando','como','para','pero'].map(v=>({ v, t:v })), def:['porque','cuando','como','para'] },
      { id:'modo', label:'Qué se hace', type:'single', options:[{v:'elegir',t:'Elegir entre dos palabras y escribirla'},{v:'completar',t:'Completar con una lista de palabras'},{v:'seguir',t:'Terminar la oración'}], def:'elegir' } ] },
    corregimos:{ title:'Corregimos entre todos', consigna:'Leemos el texto y pensamos cómo mejorarlo.', single:true, cols:1, count:CNT('Cantidad de textos (uno por hoja)',[1,2,3],1), groups:[
      { id:'fuente', label:'Qué texto se usa', type:'single', options:[{v:'listo',t:'Uno ya preparado'},{v:'propio',t:'Un texto mío o de la clase'}], def:'listo' },
      { id:'que', label:'Qué se corrige', type:'multi', options:[{v:'repite',t:'Un nombre que se repite'},{v:'entonces',t:'«Y entonces, y entonces…»'},{v:'mayus',t:'Mayúsculas y puntos'}], def:['repite'], showIf:s=>s.fuente==='listo' },
      { id:'texto', label:'El texto', type:'texto', rows:6, def:'', placeholder:'Escribí o pegá acá el texto que quieren mejorar.', help:'Si es de un alumno, no hace falta poner su nombre.', showIf:s=>s.fuente==='propio' },
      { id:'ayuda', label:'Palabras de ayuda', type:'single', options:SINO, def:'si', showIf:s=>s.fuente==='listo' } ] },
    tapaLibro:{ title:'La tapa del libro', consigna:'', single:true, cols:1, count:CNT('Hojas',[1,2,3],1), groups:[
      { id:'fuente', label:'Qué libro es', type:'single', options:[{v:'listo',t:'Uno inventado, con títulos parecidos'},{v:'propio',t:'El libro que leímos'}], def:'listo' },
      { id:'titulo', label:'Título', type:'texto', rows:1, def:'', placeholder:'Ej.: el título del cuento que leyeron', showIf:s=>s.fuente==='propio' },
      { id:'otros', label:'Títulos parecidos', type:'texto', rows:3, def:'', placeholder:'Uno por renglón. Cambiá una palabra del título.', help:'Si los dejás vacíos, la hoja trae solo la tapa.', showIf:s=>s.fuente==='propio' },
      { id:'autor', label:'Renglón para quien lo escribió', type:'single', options:SINO, def:'si' } ] },
    albumPal:{ title:'Álbum de palabras', consigna:'', single:true, cols:1, count:CNT('Letras por hoja',[2,4,6],6), groups:[
      { id:'cuales', label:'Letras', type:'single', options:[{v:'todas',t:'De la A a la Z'},{v:'grupo',t:'Las de los nombres del grupo'},{v:'elegir',t:'Las que elija'}], def:'todas' },
      { id:'letras', label:'Elegir letras', type:'multi', options:ABC.map(l=>({ v:l, t:l.toUpperCase()+' '+l })), def:['a','m'], showIf:s=>s.cuales==='elegir' },
      { id:'nombres', label:'Nombres de los alumnos en su letra', type:'single', options:SINO, def:'si' },
      { id:'lista', label:'Alumnos', type:'grupo', showIf:s=>s.nombres==='si' } ] },
    cursiva:{ title:'Letra cursiva', consigna:'Repasá las letras grises y copiá en el renglón de abajo.', single:true, cols:1, count:CNT('Cantidad de modelos',[3,4,5,8,10],5), groups:[
      { id:'tipo', label:'Qué se practica', type:'single', options:[{v:'letras',t:'Letras'},{v:'palabras',t:'Palabras con dibujo'},{v:'oraciones',t:'Oraciones'},{v:'nombre',t:'El nombre del alumno'},{v:'propio',t:'Palabras u oraciones mías'}], def:'palabras' },
      { id:'letras', label:'Letras', type:'multi', options:ABC.map(l=>({ v:l, t:l.toUpperCase()+' '+l })), def:['a','m','l','e','o'], showIf:s=>s.tipo==='letras' },
      { id:'texto', label:'Tus palabras u oraciones', type:'texto', rows:4, def:'', placeholder:'Una por renglón', showIf:s=>s.tipo==='propio' },
      { id:'tam', label:'Tamaño del renglón', type:'single', options:[{v:'grande',t:'Grande'},{v:'mediano',t:'Mediano'}], def:'grande' },
      { id:'modelo', label:'Modelo', type:'single', options:[{v:'gris',t:'En gris para repasar, y un renglón para copiar'},{v:'negro',t:'Un ejemplo, y dos renglones para copiar'}], def:'gris' } ] },
  });
  Object.assign(DESC,{ palParecidas:'Un dibujo y tres palabras parecidas (pato, pasto, palo): hay que leer con atención para encontrar su nombre.', laQueNoVa:'Tachar el dibujo que no rima con los otros, o el que tiene otra cantidad de sílabas.', quienDijo:'Un cuento corto y lo que dice cada personaje, para unir o escribir quién habla.',
    loMismo:'Elegir la oración que quiere decir lo mismo con otras palabras.', conectores:'Completar oraciones con porque, cuando, como, para o pero.', corregimos:'Un texto para mejorar entre todos, con lugar para escribir la nueva versión.', tapaLibro:'Reconocer el título entre otros parecidos, copiarlo y dibujar la tapa.',
    albumPal:'De la A a la Z: cada letra con un dibujo, los nombres del grupo y renglones para sumar palabras.', cursiva:'Letras, palabras, oraciones o el nombre de cada alumno en cursiva, para repasar y copiar.' });
  Object.assign(NOTAS,{ palParecidas:'Leemos con atención palabras que se parecen. Ayuda señalar cada letra con el dedo.', laQueNoVa:'Jugamos a escuchar cómo terminan las palabras y a contar sus sílabas con palmas.', quienDijo:'Leemos un cuento y pensamos quién habla. En casa pueden leerlo con distintas voces.', loMismo:'Pensamos qué quiere decir cada oración y cómo decirlo con otras palabras.', conectores:'Aprendemos a unir ideas con palabras como «porque» o «cuando».',
    corregimos:'Mejoramos un texto entre todos: releer y cambiar también es escribir.', tapaLibro:'Trabajamos el título y la tapa del libro que leímos. Pueden contar en casa de qué se trata.', albumPal:'Juntamos palabras de la A a la Z. Pueden sumar palabras que vean en casa o en la calle.', cursiva:'Practicamos la letra cursiva. Lo importante es ir despacio y sin levantar mucho el lápiz.' });
  Object.assign(CORTA,{ palParecidas:4, laQueNoVa:3, quienDijo:1, loMismo:3, conectores:4, corregimos:1, tapaLibro:1, albumPal:4, cursiva:3 });
  Object.assign(DIF,{ palParecidas:{ facil:{nivel:'facil'}, dificil:{nivel:'dificil'} }, laQueNoVa:{ facil:{nivel:'facil',nombres:'ver'}, dificil:{nivel:'dificil',nombres:'escribir'} }, quienDijo:{ facil:{modo:'unir'}, dificil:{modo:'escribir'} }, loMismo:{ facil:{nivel:'facil'}, dificil:{nivel:'dificil'} },
    conectores:{ facil:{modo:'elegir'}, dificil:{modo:'completar'} }, cursiva:{ facil:{tam:'grande',modelo:'gris'}, dificil:{tam:'mediano',modelo:'negro'} } });
  Object.assign(PICS_HOJA,{ palParecidas:['mirar','marcar'], laQueNoVa:['escuchar','tachar'], quienDijo:['leer','unir'], loMismo:['leer','marcar'], conectores:['leer','completar'], corregimos:['leer','escribir'], tapaLibro:['escribir','dibujar'], albumPal:['mirar','escribir'], cursiva:['mirar','copiar'] });
  VINC.unshift(['cursiva',/cursiva|manuscrita|ligada/],['conectores',/conector|nexo|causa y consecuencia/],['corregimos',/revision|reescritura|correccion|borrador/],['tapaLibro',/titulo|paratexto|tapa del libro/],['laQueNoVa',/rima|conciencia fonologica/]);
  'palParecidas laQueNoVa loMismo conectores'.split(' ').forEach(id=>SIN_REPETIR.add(id));
  'dijeron corregimos tapa albumHoja cursivaRen'.split(' ').forEach(t=>SIN_TARJETA.add(t));

  /* ---------- Palabras que se confunden ---------- */
  GEN.palParecidas=(sel,count)=>{
    const ids=Object.keys(PARECIDAS).filter(id=>DIBUJOS[id]);
    return { kind:'blocks', cols:1, items:porTurno(['p'],Math.min(count,ids.length),()=>{ const id=pick(ids), otras=shuffle([...PARECIDAS[id]]);
      if (sel.nivel==='facil') otras[1]=nombreDib(pick(ids.filter(x=>nombreDib(x)[0]!==nombreDib(id)[0] && !PARECIDAS[id].includes(nombreDib(x)))));
      return { d:id, otras }; }).map(({d,otras})=>{ const pal=nombreDib(d), op=shuffle([pal,...otras]); return { type:'parecida', key:d, d, op, ok:op.indexOf(pal), copiar:sel.copiar!=='no' }; }) };
  };
  BLOCKS.parecida={ full:true, h:it=>it.copiar?28:24,
    draw(els,it,idx,x,y,w,isKey){
      numLabel(els,idx,x,y+5); const t=it.copiar?25:22; pintarDib(els,it.d,x+9,y,t);
      const x0=x+t+15, pa=(x+w-x0+4)/3, al=it.copiar?11:13;
      it.op.forEach((p,k)=>ficha(els,x0+k*pa,y+(it.copiar?1:5),pa-4,al,p,isKey&&k===it.ok,17));
      if (it.copiar){ lineaEsc(els,x0,x+w,y+24); if (isKey) els.push({t:'text', x:x0+2, y:y+23, s:15, b:true, c:RED, str:it.op[it.ok]}); }
    } };

  /* ---------- La que no va ---------- */
  GEN.laQueNoVa=(sel,count)=>{
    const P=conDibujo(), G={}; P.forEach(d=>(G[rimaFina(d)]=G[rimaFina(d)]||[]).push(d));
    const usados=new Set(), libre=d=>!usados.has(d.id), riman=Object.values(G).filter(g=>g.length>1), dif=sel.nivel==='dificil';
    const items=porTurno(sel.tipo,count,t=>{ let si,no;
      if (t==='rimas'){ const g=pick(riman).filter(libre); if (g.length<2) return null; si=shuffle([...g]).slice(0,dif?3:2); if (dif && si.length<3 && Math.random()<.5) return null;
        no=pick(P.filter(d=>libre(d) && rimaFina(d)!==rimaFina(g[0]) && finalSil(d)!==finalSil(g[0]) && (dif)===(ultimaVocal(d)===ultimaVocal(g[0])))); }
      else { const n=pick(dif?[2,3]:[2,3]); si=shuffle(P.filter(d=>libre(d) && d.n===n)).slice(0,dif?3:2); no=pick(P.filter(d=>libre(d) && dif ? Math.abs(d.n-n)===1 : Math.abs(d.n-n)===(n===3?2:1))); }
      if (!no || si.length<2) return null;
      [...si,no].forEach(d=>usados.add(d.id));
      const op=shuffle([...si,no]); return { type:'noVa', modo:t, key:t+op.map(d=>d.id).sort().join(), op:op.map(d=>[d.id,d.pal,d.n]), ok:op.indexOf(no), nombres:sel.nombres }; });
    items.sort((a,b)=>sel.tipo.indexOf(a.modo)-sel.tipo.indexOf(b.modo));
    return { kind:'blocks', cols:1, items };
  };
  BLOCKS.noVa={ full:true, h:it=>it.nombres==='nada'?39:48,
    draw(els,it,idx,x,y,w,isKey){
      numLabel(els,idx,x,y+5);
      els.push({t:'text', x:x+8, y:y+5, s:FSB, b:true, str:it.modo==='rimas'?'Tachá el dibujo que no rima.':'Tachá el que tiene otra cantidad de sílabas.'});
      const n=it.op.length, pa=(w-8)/n, t=Math.min(29,pa-5);
      it.op.forEach(([id,pal,sil],k)=>{ const bx=x+8+k*pa, cx=bx+pa/2; pintarDib(els,id,cx-t/2,y+8,t);
        if (it.nombres==='ver') els.push({t:'text', x:cx, y:y+44, s:14, a:'center', b:true, str:pal});
        if (it.nombres==='escribir'){ lineaEsc(els,bx+3,bx+pa-3,y+46); if (isKey) els.push({t:'text', x:cx, y:y+44.6, s:13, a:'center', b:true, c:RED, str:pal}); }
        if (isKey && it.modo==='silabas') els.push({t:'text', x:cx+t/2+1, y:y+13, s:12, b:true, c:RED, str:String(sil)});
        if (isKey && k===it.ok) tacha(els,cx-t/2,y+8,t); });
    } };

  /* ---------- ¿Quién lo dijo? ---------- */
  GEN.quienDijo=(sel,count)=>{
    const orden=shuffle(HISTORIAS.map((_,i)=>i)), fijo=Number(sel.cuento); if (sel.cuento!=='azar' && HISTORIAS[fijo]) orden.sort((a,b)=>(b===fijo)-(a===fijo));
    return { kind:'blocks', cols:1, items:orden.slice(0,count).map(i=>({ type:'dijeron', i, modo:sel.modo, gl:shuffle([0,1,2,3]), pe:shuffle([0,1,2,3]) })) };
  };
  BLOCKS.dijeron={ full:true, h:()=>areaAvail(false)-5,
    draw(els,it,idx,x,y,w,isKey){
      const H=HISTORIAS[it.i], alto=areaAvail(false)-5, s=14, al=6.8, L=wrapText(H.x,s,w-12), ht=13+L.length*al+1;
      CAJA(els,x,y,w,ht,4,'#ffffff'); TIT(els,H.t,x+w/2,y+8.5,18);
      L.forEach((l,j)=>els.push({t:'text', x:x+6, y:y+16.5+j*al, s, str:l}));
      let cy=consigna(els,x,y+ht+9,w,it.modo==='unir'?'Uní cada globo con quien lo dijo.':'Escribí quién dijo cada cosa.')+5;
      if (it.modo==='unir'){
        const fh=(y+alto-cy)/4, t=Math.min(28,fh-9), dx=x+w-t-14, gw=w*.52, yG=k=>cy+fh*(k+.5);
        it.gl.forEach((g,k)=>{ const gh=17; globo(els,x,yG(k)-gh/2-2,gw,gh,H.g[g][0]); PUNTO(els,x+gw+4,yG(k)-2,1.1); });
        it.pe.forEach((p,k)=>{ const [nom,dib]=H.p[p]; pintarDib(els,dib,dx,yG(k)-t/2-3,t); els.push({t:'text', x:dx+t/2, y:yG(k)+t/2+2.5, s:13, a:'center', b:true, str:nom}); PUNTO(els,dx-4,yG(k)-2,1.1); });
        if (isKey) it.gl.forEach((g,k)=>els.push({t:'line', x1:x+gw+4, y1:yG(k)-2, x2:dx-4, y2:yG(it.pe.indexOf(H.g[g][1]))-2, w:.9, c:RED, red:true}));
      } else {
        // si queda poco lugar (letra grande, media hoja), van solo los nombres y los globos quedan cómodos
        const pa=w/4, justo=(y+alto-cy-Math.min(26,pa-10)-12)/4<21, t=justo?0:Math.min(26,pa-10);
        if (justo){ it.pe.forEach((p,k)=>ficha(els,x+k*pa+1,cy-1,pa-2,8.5,H.p[p][0],false,12)); cy+=1; }
        else it.pe.forEach((p,k)=>{ const [nom,dib]=H.p[p]; pintarDib(els,dib,x+k*pa+(pa-t)/2,cy,t); els.push({t:'text', x:x+(k+.5)*pa, y:cy+t+5, s:13, a:'center', b:true, str:nom}); });
        cy+=t+12; const fh=(y+alto-cy)/4, gw=w*(justo?.62:.57);
        it.gl.forEach((g,k)=>{ const gy=cy+k*fh, gh=Math.min(17,fh-(justo?6.5:9)); globo(els,x,gy,gw,gh,H.g[g][0],justo?11.5:12.5); lineaEsc(els,x+gw+7,x+w,gy+gh-3); if (isKey) els.push({t:'text', x:x+gw+9, y:gy+gh-4.5, s:15, b:true, c:RED, str:H.p[H.g[g][1]][0]}); });
      }
    } };

  /* ---------- Es lo mismo que decir ---------- */
  GEN.loMismo=(sel,count)=>{
    return { kind:'blocks', cols:1, items:shuffle(MISMO.map((_,i)=>i)).slice(0,count).map(i=>{ const [base,si,...no]=MISMO[i], op=shuffle([si,...(sel.nivel==='facil'?[pick(no)]:no)]); return { type:'mismo', key:'m'+i, base, op, ok:op.indexOf(si) }; }) };
  };
  BLOCKS.mismo={ full:true, h:it=>15+it.op.length*9.5,
    draw(els,it,idx,x,y,w,isKey){
      numLabel(els,idx,x,y+5); const s=Math.min(14.5,14.5*(w-9)/measure(it.base,14.5,true));
      els.push({t:'text', x:x+8, y:y+5.5, s, b:true, str:it.base}); els.push({t:'text', x:x+8, y:y+12, s:10.5, c:'#555', str:'Es lo mismo que decir:'});
      it.op.forEach((o,k)=>{ const oy=y+15.5+k*9.5, ok=isKey&&k===it.ok; els.push({t:'rect', x:x+9, y:oy, w:6, h:6, r:1.4, stroke:ok?RED:'#333', lw:ok?1:.5, fill:ok?CLARO_R:'#ffffff'});
        els.push({t:'text', x:x+19, y:oy+4.8, s:13.5, c:ok?RED:'#111', b:ok, str:o}); });
    } };

  /* ---------- Conectores ---------- */
  GEN.conectores=(sel,count)=>{
    const con=sel.con, items= sel.modo==='seguir'
      ? porTurno(con,count,c=>({ type:'conSeguir', c, a:pick(SEGUIR[c]) }))
      : porTurno(con,count,c=>pick(FRASES.filter(f=>f[2]===c))).map(f=>({ type:'conFrase', a:f[0], b:f[1], c:f[2], op: sel.modo==='elegir' ? shuffle([f[2],pick(f[3].split(' '))]) : null }));
    items.forEach(i=>{ i.key=i.a; });
    const r={ kind:'blocks', cols:1, items }; if (sel.modo==='seguir'){ r.sinRespuestas=true; r.keyItems=SIN_RESP; }
    if (sel.modo==='completar') r.top={ type:'banco', full:true, words:[...con] };
    return r;
  };
  const HUECO=30, largoFrase=(it,s)=>measure(it.a+' ',s)+HUECO+measure(' '+it.b,s)+3, enDos=(it,w)=>12.5/15*(largoFrase(it,15)-HUECO)>w-9-HUECO;
  BLOCKS.conFrase={ full:true, h:(it,w)=>(it.op?24:13)+(enDos(it,w)?9:0),
    draw(els,it,idx,x,y,w,isKey){
      const s0=15, hu=HUECO, dos=enDos(it,w), s=dos?s0:Math.min(s0,s0*(w-9-hu)/Math.max(1,largoFrase(it,s0)-hu)); let px=x+8; const yb=y+7;
      numLabel(els,idx,x,yb-1);
      els.push({t:'text', x:px, y:yb, s, str:it.a}); px+=measure(it.a+' ',s)+1; lineaEsc(els,px,px+hu,yb+1);
      if (isKey) els.push({t:'text', x:px+hu/2, y:yb, s:14, a:'center', b:true, c:RED, str:it.c}); px+=hu+1.5;
      els.push(dos?{t:'text', x:x+8, y:yb+9, s, str:it.b}:{t:'text', x:px, y:yb, s, str:it.b});
      if (it.op) it.op.forEach((o,k)=>ficha(els,x+8+k*37,y+(dos?22.5:13.5),33,9.5,o,isKey&&o===it.c,13));
    } };
  BLOCKS.conSeguir={ full:true, h:()=>24,
    draw(els,it,idx,x,y,w){
      numLabel(els,idx,x,y+6); const s=15; els.push({t:'text', x:x+8, y:y+7, s, str:it.a}); let px=x+8+measure(it.a+' ',s)+1;
      els.push({t:'text', x:px, y:y+7, s, b:true, str:it.c}); px+=measure(it.c,s,true)+2; lineaEsc(els,px,x+w,y+8); lineaEsc(els,x+8,x+w,y+20);
    } };

  /* ---------- Corregimos entre todos ---------- */
  GEN.corregimos=(sel,count)=>{
    if (sel.fuente==='propio'){ const x=String(sel.texto||'').replace(/\s+/g,' ').trim();
      return { kind:'blocks', cols:1, items:[{ type:'corregimos', t:'', x, ay:[], ok:'' }], sinRespuestas:true, keyItems:SIN_RESP, warn:x?'':'Escribí el texto en «El texto» y aparece en la hoja.' }; }
    const l=porTurno(sel.que,Math.min(count,TEXTOS.filter(t=>sel.que.includes(t.q)).length),q=>pick(TEXTOS.filter(t=>t.q===q)));
    return { kind:'blocks', cols:1, items:l.map(t=>({ type:'corregimos', q:t.q, t:t.t, x:t.x, ay:sel.ayuda==='no'?[]:t.ay, ok:t.ok })) };
  };
  const QUE={ repite:'¿Qué palabra se repite? Tachala donde no hace falta.', entonces:'¿Qué palabras se repiten? Tachalas donde no hacen falta.', mayus:'¿Dónde faltan mayúsculas y puntos? Marcalos.' };
  BLOCKS.corregimos={ full:true, h:()=>areaAvail(false)-5,
    draw(els,it,idx,x,y,w,isKey){
      const fin=y+areaAvail(false)-5; let s=16, L=wrapText(it.x,s,w-14); while (L.length>9 && s>10){ s--; L=wrapText(it.x,s,w-14); }
      const al=s*.3528*2.1, tit=it.t?10:2, ht=tit+Math.max(2,L.length)*al+4;
      let cy=consigna(els,x,y+4,w,'1. '+(QUE[it.q]||'Leemos en voz alta. Tachamos lo que se repite y marcamos lo que falta.'))+4;
      CAJA(els,x,cy,w,ht,4,DISENO.pal()[1]); if (it.t) TIT(els,it.t,x+w/2,cy+8,16);
      L.forEach((l,j)=>els.push({t:'text', x:x+7, y:cy+tit+al*(j+.72), s, str:l, fiel:it.q==='mayus'})); cy+=ht+9;
      if (it.ay.length){ const que= it.q==='mayus' ? 'Revisamos: ' : 'Pueden ayudar: '; els.push({t:'text', x, y:cy, s:FSB, b:true, str:que}); let px=x+measure(que,FSB,true)+2;
        it.ay.forEach(a=>{ const aw=measure(a,11.5,true)+6; if (px+aw>x+w+1){ px=x; cy+=10; } ficha(els,px,cy-5.6,aw,8,a,false,11.5); px+=aw+3; }); cy+=10; }
      cy=consigna(els,x,cy,w,'2. Escribimos cómo queda mejor.')+3; const n=Math.max(3,Math.floor((fin-cy)/11)); renglones(els,x,cy,w,n,11);
      if (isKey && it.ok) wrapText('Una forma posible: '+it.ok,13.5,w-3).forEach((l,j)=>els.push({t:'text', x:x+1.5, y:cy+(j+1)*11-1.6, s:13.5, b:true, c:RED, str:l, fiel:it.q==='mayus'}));
    } };

  /* ---------- Tapa del libro ---------- */
  GEN.tapaLibro=(sel,count)=>{
    const uno=s=>String(s||'').replace(/\s+/g,' ').trim(), autor=sel.autor!=='no';
    if (sel.fuente==='propio'){ const t=uno(sel.titulo), otros=String(sel.otros||'').split('\n').map(uno).filter(o=>o && o!==t).slice(0,3), op=t&&otros.length?shuffle([t,...otros]):[];
      return { kind:'blocks', cols:1, items:[{ type:'tapa', op, ok:op.indexOf(t), autor }], ...(op.length?{}:{ sinRespuestas:true, keyItems:SIN_RESP }), warn: otros.length&&!t ? 'Escribí también el título del libro.' : '' }; }
    return { kind:'blocks', cols:1, items:shuffle([...TITULOS]).slice(0,count).map(([t,...o])=>{ const op=shuffle([t,...o]); return { type:'tapa', op, ok:op.indexOf(t), t, autor }; }) };
  };
  BLOCKS.tapa={ full:true, h:()=>areaAvail(false)-5,
    draw(els,it,idx,x,y,w,isKey){
      const fin=y+areaAvail(false)-5, chica=w<130; let cy=y+4, n=1;
      if (it.op.length){
        if (it.t){ const s=Math.min(17,17*(w-52)/measure('«'+it.t+'»',17,true)); els.push({t:'text', x, y:cy+1, s:FSB, b:true, str:'El cuento se llama:'}); els.push({t:'text', x:x+measure('El cuento se llama:',FSB,true)+4, y:cy+1.4, s, b:true, str:'«'+it.t+'»'}); cy+=11; }
        cy=consigna(els,x,cy,w,`${n++}. Buscá el título y marcalo.`)+4;
        const cols=chica?1:2, cw=(w-(cols-1)*5)/cols; it.op.forEach((o,k)=>ficha(els,x+(k%cols)*(cw+5),cy+Math.floor(k/cols)*14,cw,11,o,isKey&&k===it.ok,14)); cy+=Math.ceil(it.op.length/cols)*14+6;
      }
      cy=consigna(els,x,cy,w,`${n}. Hacé la tapa: escribí el título${it.autor?', quién lo escribió':''} y dibujá.`)+4;
      const h=fin-cy, bw=Math.min(w,h*.92), bx=x+(w-bw)/2, m=8;
      els.push({t:'rect', x:bx+2, y:cy+2, w:bw, h, r:3, fill:colorDib(DISENO.pal()[2]), stroke:'#1b1b1b', lw:.5}); CAJA(els,bx,cy,bw-2,h-2,3,DISENO.pal()[1],.9);
      els.push({t:'line', x1:bx+5, y1:cy, x2:bx+5, y2:cy+h-2, w:.5, c:'#1b1b1b'});
      const ix=bx+5+m, iw=bw-2-5-2*m; CAJA(els,ix,cy+m,iw,25,2,'#ffffff',.5); lineaEsc(els,ix+4,ix+iw-4,cy+m+11); lineaEsc(els,ix+4,ix+iw-4,cy+m+21);
      if (isKey && it.t) els.push({t:'text', x:ix+iw/2, y:cy+m+9.5, s:Math.min(15,15*(iw-10)/measure(it.t,15,true)), a:'center', b:true, c:RED, str:it.t});
      let dy=cy+m+30; if (it.autor){ els.push({t:'text', x:ix, y:dy+3, s:11, b:true, str:'Lo escribió:'}); lineaEsc(els,ix+measure('Lo escribió:',11,true)+2,ix+iw,dy+4); dy+=10; }
      CAJA(els,ix,dy,iw,cy+h-2-m-dy,2,'#ffffff',.5);
    } };

  /* ---------- Álbum de palabras ---------- */
  GEN.albumPal=(sel,count)=>{
    const nombres= sel.nombres==='no' ? [] : LISTA.nombres.map(primerNombre).filter(Boolean), de=l=>nombres.filter(n=>letraInicial(n)===l).sort((a,b)=>a.localeCompare(b,'es'));
    let ls= sel.cuales==='elegir' ? ABC.filter(l=>sel.letras.includes(l)) : ABC, warn='';
    if (sel.cuales==='grupo'){ const del=ABC.filter(l=>LISTA.nombres.map(primerNombre).filter(Boolean).some(n=>letraInicial(n)===l)); if (del.length) ls=del; else warn='No hay una lista de alumnos cargada: van todas las letras.'; }
    const items=[]; for (let i=0;i<ls.length;i+=count) items.push({ type:'albumHoja', n:count, ls:ls.slice(i,i+count).map(l=>{ const p=pick(LETRA_PAL[l]); return { l, d:p.id, pal:p.nom, nom:[...new Set(de(l))] }; }) });
    return { kind:'blocks', cols:1, items, warn, sinRespuestas:true, keyItems:SIN_RESP };
  };
  BLOCKS.albumHoja={ full:true, h:()=>areaAvail(false)-5,
    draw(els,it,idx,x,y,w){
      const cols=it.n===2||w<130?1:2, filas=Math.ceil(it.n/cols), g=4, cw=(w+4-(cols-1)*g)/cols, ch=(areaAvail(false)-5-(filas-1)*g)/filas, x0=x-2;
      it.ls.forEach((e,k)=>{ const bx=x0+(k%cols)*(cw+g), by=y+Math.floor(k/cols)*(ch+g), t=Math.min(27,ch*.36), T=e.l.toUpperCase()+' '+e.l;
        DISENO.tarjeta(els,bx,by,cw,ch); CAJA(els,bx+3,by+3,Math.min(33,cw*.42),16,3,DISENO.NUMS[ABC.indexOf(e.l)%6],.6); TIT(els,T,bx+3+Math.min(33,cw*.42)/2,by+14.6,30); els[els.length-1].fiel=true;
        pintarDib(els,e.d,bx+cw-t-4,by+3,t); els.push({t:'text', x:bx+cw-t/2-4, y:by+t+7.5, s:12.5, a:'center', b:true, str:e.pal});
        // los nombres del grupo, en el lugar que queda junto al dibujo
        let ny=by+26; const nw=cw-t-13;
        if (e.nom.length){ const L=wrapText(e.nom.join(', '),12.5,nw), cabe=Math.max(1,Math.floor((t+9-22)/5.4)+1), sirve=L.length<=cabe+1; (sirve?L:wrapText(e.nom.join(', '),10,nw)).forEach((l,j)=>els.push({t:'text', x:bx+4, y:ny+j*(sirve?5.4:4.4), s:sirve?12.5:10, str:l})); ny+=(sirve?L.length*5.4:wrapText(e.nom.join(', '),10,nw).length*4.4); }
        const ry=Math.max(by+t+9,ny-3), n=Math.max(2,Math.floor((by+ch-3-ry)/9.5)), paso=(by+ch-4-ry)/n; renglones(els,bx+4,ry,cw-8,n,paso);
      });
    } };

  /* ---------- Letra cursiva ---------- */
  GEN.cursiva=(sel,count)=>{
    const base={ type:'cursivaRen', tam:sel.tam, modelo:sel.modelo, modo:sel.tipo }; let l=[], warn='';
    if (sel.tipo==='letras') l=sel.letras.map(q=>({ ...base, txt:q }));
    else if (sel.tipo==='palabras') l=shuffle([...DIBS].filter(d=>d.n<4)).slice(0,count).map(d=>({ ...base, txt:d.pal, d:d.id }));
    else if (sel.tipo==='oraciones') l=shuffle([...ORACIONES]).slice(0,count).map(t=>({ ...base, txt:t }));
    else if (sel.tipo==='nombre') l=Array.from({length:count},(_,k)=>({ ...base, k }));
    else { l=String(sel.texto||'').split('\n').map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,30).map(t=>({ ...base, txt:t })); if (!l.length){ warn='Escribí tus palabras u oraciones y aparecen en la hoja.'; l=[{ ...base, txt:'' }]; } }
    return { kind:'blocks', cols:1, items:l, warn, sinRespuestas:true, keyItems:SIN_RESP };
  };
  const alturaDe=it=>it.tam==='mediano'?3.7:4.6;
  BLOCKS.cursivaRen={ full:true, h:it=>{ const n=it.modelo==='negro'?3:2; return n*altoRenglon(alturaDe(it))+(n-1)*3.5+4.6; },
    draw(els,it,idx,x,y,w){
      const u=alturaDe(it), paso=altoRenglon(u)+3.5, n=it.modelo==='negro'?3:2, c=it.modelo==='negro'?'#111111':'#b4b4b4', dib=it.d?26:0, rx=x+(dib?dib+4:0), rw=w-(rx-x);
      const txt= it.modo==='nombre' ? nombrePropio(SH && SH.alumno) : it.txt;
      if (dib) pintarDib(els,it.d,x,y+3,dib);
      for (let k=0;k<n;k++){ const piso=renglon(els,rx,y+k*paso,rw,u); if (k||!txt) continue;
        const poner=(t,px,q=u)=>cursiva(els,t,px,piso,q,c), sep=u*2.2;
        if (it.modo==='letras'){ let px=rx+3; const M=txt.toUpperCase(); for (let j=0;j<(it.modelo==='negro'?1:3) && px+ancho(M,tamDe(u))<rx+rw;j++){ poner(M,px); px+=ancho(M,tamDe(u))+sep; } for (let j=0;j<(it.modelo==='negro'?1:12) && px+ancho(txt,tamDe(u))<rx+rw;j++){ poner(txt,px); px+=ancho(txt,tamDe(u))+sep; } }
        else { const a=ancho(txt,tamDe(u)); if (a>rw-5) poner(txt,rx+2.5,u*(rw-5)/a); else for (let px=rx+3,j=0; j<(it.modelo==='negro'?1:4) && px+a<rx+rw; j++,px+=a+sep*1.2) poner(txt,px); } }
      if (it.modo==='nombre' && !txt && it.k===0) els.push({t:'text', x:rx+1, y:y+3.4, s:9, c:'#6b7488', str:'Escribí tu nombre:'});
    } };
}
return { CURSIVA, FAMILIA, ancho, alPDF, espera, registrar, lista:()=>lista };
})();
