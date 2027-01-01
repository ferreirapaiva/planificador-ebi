/* Evaluación diagnóstica: los ejercicios sugeridos de cada grado (se marcan o se sacan)
   más cualquier ejercicio de las demás hojas. Se instala desde index.html. */
window.DIAGNOSTICA=(function(){
'use strict';
/* ---------- Ejercicios sugeridos que se suman a los de DIAG ----------
   [hoja, ajustes, cantidad, título, criterio, ¿ya marcado?] */
const MAS={
 1:{ mate:[['numCien',{tipo:['antpos','serie'],nivel:'facil'},4,'Números','Completa series y dice el anterior y el siguiente.',1],['cuentaDib',{tipo:['resta'],nivel:'facil'},1,'Sacar','Resta con apoyo de dibujos.'],['partesUnidad',{tipo:['pintar'],nivel:'facil'},2,'Mitades','Reconoce la mitad de una figura.']],
     lengua:[['fonologica',{tipo:['inicial'],nivel:'facil'},2,'Sonido del comienzo','Reconoce palabras que empiezan con el mismo sonido.',1],['fonologica',{tipo:['vocalFin'],nivel:'facil'},2,'Vocal del final','Reconoce la vocal con la que termina una palabra.'],['fonologica',{tipo:['vocales'],nivel:'facil'},2,'Vocales de la palabra','Reconoce las vocales que suenan en una palabra.'],['fonologica',{tipo:['rima'],nivel:'facil'},2,'Rimas','Reconoce palabras que terminan igual.'],['silabasPal',{tipo:['completar'],nivel:'facil'},2,'La sílaba que falta','Completa palabras con una sílaba.'],['lecturaIni',{tipo:['vf']},2,'Leer con dibujos','Lee oraciones cortas.']] },
 2:{ mate:[['geoIni',{nivel:'facil'},2,'Figuras','Reconoce figuras y sus partes.',1],['hora',{tipo:['leer'],precision:'hora'},2,'La hora','Lee la hora en punto.'],['kiosco',{},2,'El kiosco','Resuelve compras sencillas.'],['medidasIni',{tipo:['regla'],nivel:'facil'},1,'Medir','Mide con la regla.']],
     lengua:[['silabasPal',{tipo:['armar'],nivel:'facil'},2,'Sílabas','Arma palabras con sílabas.',1],['fonologica',{tipo:['inicial'],nivel:'facil'},2,'Sonido del comienzo','Reconoce palabras que empiezan con el mismo sonido.'],['fonologica',{tipo:['vocal'],nivel:'facil'},2,'Vocales','Reconoce la vocal con la que empieza una palabra.'],['concordancia',{tipo:['articulo','adjetivo']},3,'Palabras que van juntas','Combina artículo, sustantivo y adjetivo.'],['dictado',{tipo:'palabras'},6,'Dictado','Escribe palabras dictadas.']] },
 3:{ mate:[['tablas',{tipo:['completar'],tablas:[2,5,10],hasta:10},6,'Tablas','Recuerda las tablas del 2, del 5 y del 10.',1],['kiosco',{},2,'El kiosco','Resuelve compras con billetes y monedas.'],['hora',{},2,'La hora','Lee la hora.'],['patrones',{nivel:'chico'},2,'Series','Completa series y descubre la regla.'],['fracciones',{tipo:['leer'],nivel:'basico'},2,'Fracciones','Reconoce fracciones pintadas.']],
     lengua:[['ordenarOr',{tipo:['oracion'],nivel:'facil'},2,'Oraciones','Arma oraciones con sentido.',1],['vocabulario',{modo:'elegir'},3,'Vocabulario','Conoce sinónimos y antónimos.'],['concordancia',{},3,'Artículo, sustantivo y adjetivo','Respeta el género y el número.'],['dictado',{tipo:'oraciones'},3,'Dictado','Escribe oraciones dictadas.'],['produccion',{},1,'Escribir un texto','Escribe un texto breve con sentido.']] },
 4:{ mate:[['hora',{},2,'La hora','Lee la hora y calcula duraciones.',1],['medidas',{tipo:['conversion'],unidades:['long','masa','cap']},3,'Medidas','Convierte unidades de medida.'],['rectas',{},2,'Rectas y ángulos','Reconoce rectas y clasifica ángulos.'],['patrones',{},2,'Series','Completa series y descubre la regla.'],['graficos',{},3,'Gráficos','Interpreta datos en un gráfico.']],
     lengua:[['puntuacion',{},2,'Signos de puntuación','Usa comas, punto y signos.',1],['vocabulario',{modo:'elegir'},3,'Vocabulario','Conoce sinónimos y antónimos.'],['sujeto',{tipo:['separar']},2,'Sujeto y predicado','Separa el sujeto y el predicado.'],['dictado',{tipo:'oraciones'},3,'Dictado','Escribe oraciones dictadas.'],['produccion',{},1,'Escribir un texto','Escribe un texto con inicio, desarrollo y cierre.']] },
 5:{ mate:[['multiplos',{},4,'Múltiplos y divisores','Reconoce múltiplos y divisores.',1],['rectas',{},2,'Rectas y ángulos','Clasifica y mide ángulos.'],['decimales',{tipo:['suma','resta'],nivel:'facil'},3,'Cuentas con decimales','Suma y resta con decimales.'],['circulo',{},2,'Círculo','Reconoce radio y diámetro.'],['graficos',{},3,'Gráficos','Interpreta datos en un gráfico.']],
     lengua:[['sujeto',{tipo:['separar']},2,'Sujeto y predicado','Separa el sujeto y el predicado.',1],['puntuacion',{},2,'Signos de puntuación','Usa comas, punto y signos.'],['formacion',{},3,'Familias de palabras','Usa prefijos y sufijos.'],['dictado',{tipo:'texto'},6,'Dictado','Escribe un texto dictado.'],['produccion',{},1,'Escribir un texto','Escribe un texto con inicio, desarrollo y cierre.']] },
 6:{ mate:[['multiplos',{},4,'Múltiplos y divisores','Reconoce números primos, múltiplos y divisores.',1],['enteros',{},3,'Números negativos','Ordena y compara números enteros.'],['rectas',{},2,'Rectas y ángulos','Mide y traza ángulos.'],['volumen',{},2,'Áreas y volumen','Calcula áreas y volúmenes.'],['probabilidad',{},3,'Probabilidad y promedio','Calcula el promedio y reconoce la probabilidad.']],
     lengua:[['formacion',{},3,'Familias de palabras','Usa prefijos y sufijos.',1],['diptongo',{},3,'Diptongo e hiato','Separa en sílabas y reconoce diptongos e hiatos.'],['puntuacion',{},2,'Signos de puntuación','Usa comas, punto y signos.'],['dictado',{tipo:'texto'},6,'Dictado','Escribe un texto dictado.'],['produccion',{},1,'Escribir un texto','Escribe un texto con inicio, desarrollo y cierre.']] } };
/* ---------- Ejercicios de las demás hojas: [hoja, cantidad, criterio, aclaración para el título] ---------- */
const OTROS={
 mate:[['numCien',4,'Lee, ordena y compara números hasta 100.'],['numeracion',4,'Ordena y compara números.','completá y ordená'],['escribir',4,'Lee, escribe y descompone números.','completá'],['adivNum',2,'Usa pistas para descubrir un número.','leé las pistas'],['patrones',3,'Completa series y descubre la regla.','completá o descubrí la regla'],['multiplos',4,'Reconoce múltiplos y divisores.'],['enteros',3,'Ordena y opera con números enteros.'],['conteoDib',2,'Cuenta y compara cantidades.'],['cuentaDib',2,'Suma y resta con apoyo de dibujos.'],['sumas',3,'Resuelve sumas.'],['restas',3,'Resuelve restas.'],['mult',3,'Resuelve multiplicaciones.'],['div',2,'Resuelve divisiones.'],['tablas',6,'Recuerda las tablas de multiplicar.','completá'],['mental',6,'Calcula mentalmente.'],['kiosco',2,'Resuelve situaciones de compra.','mirá los precios'],['dinero',2,'Usa billetes y monedas.'],['problemas',2,'Elige la operación y resuelve.'],['uruguay',2,'Elige la operación y resuelve.'],['partesUnidad',2,'Reconoce mitades y partes iguales.'],['fracciones',4,'Reconoce, compara y opera con fracciones.'],['decimales',3,'Opera con decimales.'],['porcentajes',3,'Calcula porcentajes.'],['geoIni',2,'Reconoce figuras y cuerpos.'],['circulo',3,'Reconoce los elementos del círculo.'],['rectas',2,'Reconoce rectas y ángulos.'],['cuerposArmar',2,'Reconoce cuerpos geométricos.'],['medidasIni',2,'Mide y compara.'],['medidas',3,'Usa unidades de medida y calcula.'],['hora',2,'Lee la hora y calcula duraciones.'],['recorrido',1,'Sigue y escribe un recorrido.','una casilla por flecha'],['plano',1,'Ubica puntos en el plano.'],['volumen',2,'Calcula áreas y volúmenes.'],['datosIni',3,'Lee datos en un gráfico.'],['graficos',3,'Interpreta datos en un gráfico.'],['probabilidad',3,'Calcula el promedio y reconoce la probabilidad.']],
 lengua:[['fonologica',3,'Reconoce los sonidos de las palabras.'],['laQueNoVa',2,'Reconoce rimas y sílabas.','tachá la que no va'],['silabasPal',2,'Arma y completa palabras con sílabas.'],['letras',1,'Reconoce las letras.'],['caligrafia',2,'Traza las letras.'],['cursiva',2,'Lee y escribe en letra cursiva.'],['nombrarDib',4,'Escribe palabras.','escribí el nombre de cada dibujo'],['palParecidas',3,'Distingue palabras parecidas.','rodeá el nombre del dibujo'],['lecturaIni',2,'Lee palabras y oraciones cortas.'],['ortografia',6,'Aplica reglas de ortografía.','completá o marcá la correcta'],['acentos',4,'Reconoce la sílaba tónica y usa la tilde.'],['diptongo',3,'Reconoce diptongos e hiatos.'],['puntuacion',2,'Usa mayúsculas, punto y signos.','escribí de nuevo cada oración'],['dictado',6,'Escribe lo que escucha.'],['concordancia',3,'Respeta el género y el número.'],['clases',2,'Reconoce clases de palabras.'],['verbos',3,'Usa los tiempos de los verbos.'],['vocabulario',3,'Conoce sinónimos y antónimos.'],['formacion',3,'Usa prefijos, sufijos y palabras compuestas.'],['ordenarOr',2,'Arma oraciones y ordena palabras.','ordená'],['conectores',3,'Une ideas con conectores.'],['loMismo',2,'Comprende oraciones que dicen lo mismo.','marcá la que quiere decir lo mismo'],['sujeto',2,'Reconoce sujeto y predicado.'],['comprension',4,'Lee un texto y responde preguntas.'],['quienDijo',1,'Comprende quién habla en un cuento.'],['tapaLibro',1,'Anticipa a partir de la tapa.'],['produccion',1,'Escribe un texto con sentido.'],['corregimos',1,'Mejora un texto.','leé y mejoralo']],
 ciencias:[['esquemas',1,'Reconoce las partes de un esquema.','escribí el nombre de cada parte'],['animales',6,'Clasifica animales.'],['ciclos',1,'Ordena las etapas de la vida.'],['cadenas',2,'Completa cadenas alimentarias.','completá'],['orientacion',3,'Se orienta con los puntos cardinales.'],['lineas',4,'Ordena hechos en el tiempo.'],['mapas',4,'Ubica lugares en el mapa.'],['vf',4,'Distingue afirmaciones verdaderas y falsas.'],['completar',4,'Conoce el vocabulario del tema.'],['misPreguntas',3,'Responde preguntas de la clase.']] };
const GRUPOS=[['otMate','Agregar de Matemática','mate'],['otLen','Agregar de Lengua','lengua'],['otCie','Agregar de Ciencias, Uruguay y mis preguntas','ciencias']];
const FIJO={ vf:{corregir:'no'}, completar:{banco:'no'}, cuerposArmar:{tipo:'elementos'} }, CON_TEMA=['vf','completar'];
/* Ajustes que se pueden tocar en cada ejercicio agregado */
const AJUSTA=new Set('tipo modo tipos cifras sumandos cifrasA cifrasB dividendo divisor resto tablas dif op hasta foco con diagramas mapa seres unidades tema bancoTema'.split(' '));
const nombre=id=>{ for (const a of CATALOG) for (const i of a.items) if (i.id===id) return i.name; return ACTIVITIES[id].title; };
const gradoDe=sel=>Number(sel.grado)||3, copia=v=>Array.isArray(v)?[...v]:v;
const sug=(g,a)=>[...DIAG[g][a].map(e=>[...e.slice(0,5),1]),...MAS[g][a]].map((e,i)=>({ id:g+a[0]+i, act:e[0], s:e[1], n:e[2], t:e[3], c:e[4], on:!!e[5], nuevo:i>=DIAG[g][a].length }));
const AREAS=['mate','lengua'], areas=sel=>sel.area==='ambas'?AREAS:sel.area==='ninguna'?[]:[sel.area||'mate'];
const claveSug=(g,a)=>`sug~${g}~${a}`, DEF=(g,a)=>sug(g,a).filter(e=>e.on).map(e=>e.id);   // cada grado recuerda lo que se marcó
const sugeridos=sel=>areas(sel).flatMap(a=>sug(gradoDe(sel),a));
const enGrado=(id,g)=>{ const r=RANGO[id]; return !r || (g>=r[0]&&g<=r[1]); };
const otros=(sel,k)=>OTROS[k].filter(o=>sel.ver==='todos' || enGrado(o[0],gradoDe(sel)));
const marcados=sel=>GRUPOS.flatMap(([id,,k])=>otros(sel,k).filter(o=>(sel[id]||[]).includes(o[0])));
/* Ajustes de partida: los de la hoja, los del grado y los propios de la evaluación */
function partida(act,g){
  const A=ACTIVITIES[act], r=RANGO[act], f={}; A.groups.forEach(x=>{ f[x.id]=copia(x.def); });
  return Object.assign(f, presetDe(act, r?Math.min(r[1],Math.max(r[0],g)):g), FIJO[act]||{});
}
const clave=(act,gid,g)=>`${act}~${gid}~${g}`;
function ajustes(act,sel){ const g=gradoDe(sel), f=partida(act,g); ACTIVITIES[act].groups.forEach(x=>{ const v=sel[clave(act,x.id,g)]; if (v!==undefined) f[x.id]=copia(v); }); return f; }
const usaVocal=sel=>sugeridos(sel).some(e=>e.act==='fonologica'&&puesto(sel,e)) || (sel.otLen||[]).includes('fonologica')&&marcados(sel).some(o=>o[0]==='fonologica');
const puesto=(sel,e)=>{ const g=gradoDe(sel), a=e.id[1]==='m'?'mate':'lengua'; return (sel[claveSug(g,a)]||DEF(g,a)).includes(e.id); };
function grupos(sel){
  const si=APOYOS.kit.uni, g=gradoDe(sel), G=[
    { id:'grado', label:'Al empezar', type:'single', options:rango(1,6).map(n=>({ v:n, t:n+'.º año' })), def:3 },
    { id:'area', label:'Ejercicios sugeridos de', type:'single', options:[ {v:'mate',t:'Matemática'},{v:'lengua',t:'Lengua'},{v:'ambas',t:'Las dos'},{v:'ninguna',t:'Ninguno: los elijo yo'} ], def:'mate' }];
  areas(sel).forEach(a=>G.push({ id:claveSug(g,a), label:`${a==='mate'?'Matemática':'Lengua'}, sugeridos para ${g}.º: marcá o sacá`, type:'multi', libre:true, options:sug(g,a).map(e=>({ v:e.id, t:e.t })), def:DEF(g,a) }));
  G.push({ ...si('palabra','Palabra escrita debajo del dibujo (en las respuestas siempre aparece)',[['no','No: solo el dibujo'],['si','Sí']]), showIf:usaVocal });
  GRUPOS.forEach(([id,label,k])=>G.push({ id, label, type:'multi', libre:true, options:otros(sel,k).map(o=>({ v:o[0], t:nombre(o[0]) })), def:[] }));
  G.push(si('ver','En las listas de arriba, mostrar',[['grado',`Los ejercicios de ${g}.º`],['todos','Los de todos los grados']]));
  const M=marcados(sel); if (M.some(o=>CON_TEMA.includes(o[0]))) G.push({ id:'tema', label:'Tema para «Verdadero o falso» y «Completar»', type:'bank', def:'b-digestivo' });
  M.forEach(([act,n])=>{ const nom=nombre(act), base=ajustes(act,sel), ini=partida(act,g);
    if (n>1 && act!=='animales' && act!=='mapas' && act!=='lineas') G.push({ id:clave(act,'n',g), label:nom+' · Cantidad', type:'single', options:[...new Set([1,2,3,4,6,8,10,n])].sort((a,b)=>a-b).map(v=>({ v, t:String(v) })), def:n });
    ACTIVITIES[act].groups.filter(x=>x.options && ['multi','single'].includes(x.type) && AJUSTA.has(x.id) && !(act==='cuerposArmar') && (!x.showIf||x.showIf(base))).forEach(x=>G.push({ id:clave(act,x.id,g), label:nom+' · '+x.label, type:x.type, options:x.options, def:copia(ini[x.id]) })); });
  G.push({ id:'registro', label:'Agregar el cuadro para registrar los resultados', type:'single', options:SINO, def:'si' });
  return G;
}

/* ---------- Armar la evaluación ---------- */
/* Fuera de su hoja, algunos ejercicios cortos necesitan decir qué hay que hacer */
function aclarar(act,it,q){
  if (it.type!=='fill') return it; const P=it.parts, r=(P.find(p=>p&&p.b!==undefined)||{}).b||''; let antes='', fin='';
  if (act==='clases' && !/plural/.test(q)){ const de=String(P[0]), pl=s=>/^(los|las) /.test(s); antes= pl(de)!==pl(r) ? (pl(r)?'En plural:':'En singular:') : /^(la|las) /.test(r)?'En femenino:':'En masculino:'; }
  else if (act==='verbos' && /^(presente|pasado|futuro)$/.test(r)) fin='(pasado, presente o futuro)';
  else if (act==='acentos') antes='Poné la tilde si hace falta:';
  else if (/^[<>=]$/.test(r) && !/</.test(q)) fin= act==='fracciones' ? '(<, > o =)' : '(< o >)';
  return antes||fin ? { ...it, parts:[...(antes?[antes]:[]),...P,...(fin?[fin]:[])] } : it;
}
const ENTERAS=new Set(['dictado','produccion','letras','quienDijo','tapaLibro','corregimos']);
function armar(sel,count,ctx){
  const L=[], g=gradoDe(sel), items=[], rub=[], claves=[], ya=new Set(); let base=0, aviso='';
  sugeridos(sel).filter(e=>puesto(sel,e)).forEach(e=>{ const f=e.nuevo?partida(e.act,g):(()=>{ const q={}; ACTIVITIES[e.act].groups.forEach(x=>{ q[x.id]=copia(x.def); }); return q; })();
    L.push({ act:e.act, f:Object.assign(f,e.s), n:e.n===1||e.act==='comprension'||e.act==='dictado'?e.n:Math.max(1,Math.round(e.n*count/4)), t:e.t, c:e.c, q:String(e.s.tipo)==='plural'?'escribí en plural':DIAG_QUE[e.act]||'' }); });
  marcados(sel).forEach(([act,n,c,q])=>{ const v=Number(sel[clave(act,'n',g)]); L.push({ act, f:ajustes(act,sel), n:v||n, t:nombre(act), c, q:q||'' }); });
  const letra=i=>i<26?'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]:'A'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i-26];
  L.forEach(({act,f,n,t,c,q})=>{
    if (act==='fonologica') f.palabra=sel.palabra==='si'?'si':'no';
    if (CON_TEMA.includes(act) && !(ctx&&ctx.bank&&ctx.bank.entries.length)){ aviso='Elegí un tema para las preguntas de palabras.'; return; }
    const A=ACTIVITIES[act], hace=()=>GEN[act](f,n,{ bank:ctx&&ctx.bank||null, comp:null }); let res;
    res=completar(act,hace(),n,hace);
    // una actividad repetida en dos partes de la evaluación no repite ejercicios
    const k=it=>act+JSON.stringify({ ...it, diff:0, orden:0, opts:0, piezas:0, ok:typeof it.ok==='string'?it.ok:0 }), pasa=r=>(Array.isArray(r)?r:r.items).filter(it=>isEj(it)||!it.type).some(it=>ya.has(k(it)));
    for (let z=0;z<12&&pasa(res);z++) res=completar(act,hace(),n,hace);
    const lista=(Array.isArray(res)?res:res.items).map(it=>aclarar(act,it,q)); lista.forEach(it=>ya.add(k(it)));
    if (!lista.length || (act==='misPreguntas' && res.warn)){ aviso=res.warn||aviso; return; }
    if (Array.isArray(res)) lista.sort((a,b)=>(a.diff||0)-(b.diff||0));
    const ops=!lista[0].type, cant=ops?lista.length:lista.filter(isEj).length, l=letra(rub.length);
    if (act==='caligrafia' || act==='cursiva') lista.unshift({ type:'tituloLec', full:true, text:'' });   // aire para la consigna del renglón
    // el texto y las preguntas van en dos partes, para que una lectura larga pueda pasar a la hoja siguiente
    const tit=q?t+': '+q:t;
    if (ENTERAS.has(act)){   // ocupan un lugar grande: van aparte, con el alto justo
      lista.forEach((sub,i)=>{ const nn=act==='dictado'?sub.n:1, alto=act!=='dictado'?0:sub.modo==='palabras'?Math.ceil(sub.n/2)*16:sub.n*(sub.modo==='oraciones'?28:10)+12;
        items.push({ type:'parteFija', base:base+i, letra:l, titulo:tit+(act==='dictado'?': escribí lo que te dictan':''), alto, sub:{ ...sub, base:base+i }, n:nn }); });
      if (act==='dictado' && res.keyItems) claves.push(...res.keyItems);
      const c2=act==='dictado'?lista[0].n:lista.length; base+=c2; rub.push({ letra:l, titulo:t, criterio:c, n:c2 }); return;
    }
    const texto=act==='comprension' ? lista.splice(0,lista.findIndex(isEj)) : null;
    if (res.top) lista.unshift({ ...res.top, full:true });
    if (texto) items.push({ type:'grupo', base, fmt:'vertical', items:texto, cols:1, letra:l, titulo:tit, n:0 });
    items.push({ type:'grupo', base, ops:ops?lista:undefined, fmt:f.formato||'vertical', items:ops?undefined:lista, cols:Array.isArray(res)?(A.cols||2):(res.cols||1), letra:l, titulo:texto?'':tit, n:cant });
    base+=cant; rub.push({ letra:l, titulo:t, criterio:c, n:cant });
  });
  if (!items.length) return { kind:'blocks', cols:1, items:[{ type:'texto', full:true, text:'Marcá al menos un ejercicio para armar la evaluación.' }], warn:aviso||'Marcá al menos un ejercicio.' };
  if (sel.registro!=='no') items.push({ type:'rubricaEval', secs:rub, tipo:'cotejo' });
  return { kind:'blocks', cols:1, items, warn:aviso, ...(claves.length?{ keyItems:[...items,...claves] }:{}) };
}
function instalar(){
  const A=ACTIVITIES.diagnostica, fijos=()=>state.per&&state.per.diagnostica&&state.per.diagnostica.sel||{ grado:3, area:'mate' };
  Object.defineProperty(A,'groups',{ get:()=>grupos(fijos()), configurable:true, enumerable:true });
  GEN.diagnostica=armar;
  DESC.diagnostica='Para empezar el año: ejercicios sugeridos para cada grado, que podés marcar o sacar, y cualquier otro de las demás hojas. Con un cuadro para registrar los resultados.';
}
return { instalar, grupos, OTROS, sug };
})();
