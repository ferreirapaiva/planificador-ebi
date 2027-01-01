/* «Tickets de salida»: preguntas cortas para responder antes de irse.
   Cuatro formatos, temas de todos los espacios y el nombre de cada alumno.
   Los ejercicios salen de las demás hojas; los dibujos, de stickers.js.
   Se instala desde index.html, cuando ya están todas las hojas. */
window.TICKETS=(function(){
'use strict';
/* ---------- Temas ----------
   act: hoja de donde salen; bancos: temas de palabras; lista: preguntas propias; g: grados */
const MATE=[
 {id:'numCien',t:'Números hasta 100',act:'numCien',sel:{tipo:['antpos','serie','comparar']},g:[1,2]},
 {id:'numeracion',t:'Numeración',act:'numeracion',sel:{tipo:['antpos','serie'],cifras:[3]},g:[2,6]},
 {id:'escribir',t:'Escribir números',act:'escribir',sel:{tipo:['aPalabras','aNumero','descomponer'],cifras:[3]}},
 {id:'patrones',t:'Series y patrones',act:'patrones',sel:{tipo:['suma','resta','regla'],nivel:'chico'}},
 {id:'sumas',t:'Sumas',act:'sumas',sel:{dif:['con'],cifras:[2],sumandos:[2]},fijo:{formato:'linea'}},
 {id:'restas',t:'Restas',act:'restas',sel:{dif:['con'],cifras:[2]},fijo:{formato:'linea'}},
 {id:'mult',t:'Multiplicaciones',act:'mult',sel:{cifrasA:[2],cifrasB:[1]},fijo:{formato:'linea'}},
 {id:'div',t:'Divisiones',act:'div',sel:{dividendo:[2],divisor:[1],resto:['exacta']},fijo:{formato:'linea'}},
 {id:'tablas',t:'Tablas de multiplicar',act:'tablas',sel:{tipo:['completar','faltante'],tablas:[2,3,4,5,6,7,8,9],hasta:10}},
 {id:'mental',t:'Cálculo mental',act:'mental',sel:{tipo:['tablas','dobles','complementos'],tablas:[2,3,4,5,6,7,8,9,10],nivel:'basico'}},
 {id:'problemas',t:'Problemas',act:'problemas'},
 {id:'uruguay',t:'Problemas de Uruguay',act:'uruguay'},
 {id:'kiosco',t:'El kiosco',act:'kiosco',sel:{tipo:['pedido','justo','alcanza','cuantos']}},
 {id:'multiplos',t:'Múltiplos y divisores',act:'multiplos',sel:{tipo:['multiplos','divisores','criterios']}},
 {id:'fracciones',t:'Fracciones',act:'fracciones',sel:{tipo:['equivalentes','comparar','sumar'],nivel:'basico'}},
 {id:'decimales',t:'Decimales',act:'fracciones',sel:{tipo:['decimal','compDec']},g:[4,6]},
 {id:'cuentasDec',t:'Cuentas con decimales',act:'decimales',sel:{tipo:['diez','problema']},g:[5,6]},
 {id:'porcentajes',t:'Porcentajes',act:'porcentajes',sel:{tipo:['de','equiv','descuento']}},
 {id:'enteros',t:'Números negativos',act:'enteros',sel:{tipo:['comparar','opuesto','operar']}},
 {id:'medidas',t:'Medidas',act:'medidas',sel:{tipo:['conversion'],unidades:['long','masa','cap']}},
 {id:'hora',t:'La hora',act:'hora',sel:{tipo:['cuanto','calendario'],precision:'cuarto'}},
 {id:'circulo',t:'Círculo y circunferencia',act:'circulo',sel:{tipo:['elegir','calcular']}},
 {id:'azar',t:'Seguro, posible o imposible',act:'datosIni',sel:{tipo:['azar']},g:[1,6]}];
const LEN=[
 {id:'ortografia',t:'Ortografía',act:'ortografia',sel:{tipo:['bv','csz','gj','lly']},fijo:{modo:'completar'}},
 {id:'acentos',t:'Tildes',act:'acentos',sel:{clases:['aguda','grave','esdrújula']},fijo:{tipo:['tilde']}},
 {id:'puntuacion',t:'Signos y mayúsculas',act:'puntuacion',sel:{tipo:['mayusculas','signos','comas']}},
 {id:'diptongo',t:'Separar en sílabas',act:'diptongo',fijo:{tipo:['silabas']}},
 {id:'concordancia',t:'Artículo, sustantivo y adjetivo',act:'concordancia',sel:{tipo:['articulo','adjetivo','plural']}},
 {id:'clases',t:'Plural y género',act:'clases',fijo:{tipo:['plural','genero']}},
 {id:'verbos',t:'Verbos',act:'verbos',sel:{tiempo:['presente','pasado','futuro'],conj:['ar','er','ir']},fijo:{modo:['frase','tiempo']}},
 {id:'vocabulario',t:'Sinónimos y antónimos',act:'vocabulario'},
 {id:'formacion',t:'Prefijos, sufijos y compuestas',act:'formacion'},
 {id:'ordenarOr',t:'Ordenar oraciones',act:'ordenarOr',fijo:{tipo:['oracion']}},
 {id:'loMismo',t:'Es lo mismo que decir',act:'loMismo'},
 {id:'lectura',t:'Lo que leímos hoy',lista:['¿Quién es el personaje principal? ¿Cómo es?','¿Qué parte te gustó más? ¿Por qué?','Contá en una oración de qué trata lo que leímos.','¿Qué problema aparece en la historia?','¿Qué otro título le pondrías?','Escribí una palabra nueva y qué quiere decir.','¿Qué le preguntarías a quien lo escribió?','Cambiale el final: ¿qué pasaría?','¿A quién se lo recomendarías? ¿Por qué?','¿Qué pasó primero y qué pasó al final?']}];
const CIE=[
 {id:'cuerpo',t:'El cuerpo humano',bancos:['b-digestivo','b-respiratorio','b-circulatorio']},
 {id:'seres',t:'Animales y plantas',bancos:['b-animales','b-plantas','b-reproduccion']},
 {id:'celula',t:'La célula',bancos:['b-celula']},
 {id:'agua',t:'Agua y suelo',bancos:['b-agua','b-suelo']},
 {id:'materia',t:'La materia, la luz y la electricidad',bancos:['b-materia','b-luz','b-electricidad']},
 {id:'cielo',t:'La Tierra y el universo',bancos:['b-solar','b-tierra','b-universo']},
 {id:'experim',t:'Después de un experimento',lista:['¿Qué queríamos averiguar?','¿Qué pensabas que iba a pasar? ¿Y qué pasó?','¿Qué cambiarías para probar otra vez?','Dibujá o escribí lo que observaste.','¿Qué materiales usamos?','Escribí una conclusión con tus palabras.','¿Qué te sorprendió?']},
 {id:'patria',t:'Símbolos y próceres de Uruguay',bancos:['b-patrios']},
 {id:'deptos',t:'Departamentos de Uruguay',bancos:['b-departamentos']},
 {id:'orientacion',t:'Puntos cardinales',act:'orientacion',sel:{tipo:['direccion','sol']}},
 {id:'comunidad',t:'Familia y comunidad',bancos:['b-familia']},
 {id:'democracia',t:'Gobierno y democracia',bancos:['b-democracia']}];
const MAS=[
 {id:'aprendi',t:'Lo que aprendí hoy',lista:['Algo que aprendí hoy es…','Una pregunta que me quedó es…','Lo que más me costó fue…','Explicáselo a alguien que hoy faltó:','¿Para qué te puede servir lo que aprendiste?','Escribí un ejemplo de lo que vimos hoy.','Mañana me gustaría repasar…','¿Con qué lo podés relacionar?','Lo más importante de la clase fue…','¿Qué hiciste cuando algo no te salía?','Si fueras docente, ¿qué preguntarías?','Una palabra que resume la clase y por qué:']},
 {id:'emociones',t:'Emociones',lista:['Hoy me sentí… porque…','¿En qué momento te sentiste bien?','¿Hubo algo que te molestó? ¿Qué hiciste?','Algo que me ayuda a calmarme es…','¿Qué te gustaría que pase mañana?','¿A quién le podés pedir ayuda en la escuela?','Algo que hoy me dio orgullo es…','¿Cómo te diste cuenta de lo que sentías?','Algo que todavía no me sale, pero voy a seguir intentando, es…']},
 {id:'convivencia',t:'Convivencia',lista:['¿A quién ayudaste hoy? ¿Cómo?','Quiero darle las gracias a… por…','¿Qué hicimos bien como grupo?','¿Qué acuerdo nos falta cumplir mejor?','Escribí un mensaje lindo para alguien de la clase.','¿Cómo se puede sumar a quien quedó afuera de un juego?','Un problema que hoy se resolvió hablando fue…']},
 {id:'equipo',t:'Trabajo en equipo y salas de escape',lista:['¿Qué aportaste vos al equipo?','¿Qué desafío les costó más? ¿Cómo lo resolvieron?','¿Cómo se repartieron las tareas?','¿Qué harían distinto la próxima vez?','¿Qué pista o idea les sirvió más?','¿Todos pudieron opinar? ¿Cómo lo lograron?','¿Qué aprendiste de alguien de tu equipo?']},
 {id:'vf',t:'Verdadero o falso',act:'vf',fijo:{corregir:'no'},banco:true},
 {id:'definiciones',t:'Definiciones',act:'completar',fijo:{modo:'definicion',banco:'no'},banco:true},
 {id:'banco',t:'Mi banco de preguntas'},
 {id:'propias',t:'Mis preguntas'}];
const GRUPOS=[['temas','Matemática',MATE],['temLen','Lengua',LEN],['temCie','Ciencias y Uruguay',CIE],['temMas','Para cualquier clase',MAS]], TODOS=GRUPOS.flatMap(g=>g[2]), T=Object.fromEntries(TODOS.map(x=>[x.id,x]));
const bancosDe=x=>{ const l=BUILTIN_BANKS.filter(b=>x.bancos.includes(b.id)), v=l.filter(bancoVisible); return v.length?v:l; };
/* ¿Se muestra en el grado elegido? */
const vale=x=>{ const g=OPT.grado; if (!g) return true; if (x.g) return g>=x.g[0]&&g<=x.g[1]; if (x.bancos) return BUILTIN_BANKS.some(b=>x.bancos.includes(b.id)&&bancoVisible(b)); return !x.act||x.act==='vf'||x.act==='completar'||paraGrado(x.act); };
const elegidos=sel=>{
  if (sel.temLen===undefined && Array.isArray(sel.temas)){ const v=sel.temas; GRUPOS.forEach(([k,,l])=>{ sel[k]=v.filter(id=>l.some(x=>x.id===id)); }); }   // tickets guardados de antes: un solo grupo de temas
  return GRUPOS.flatMap(([k,,l])=>l.filter(x=>vale(x)&&(sel[k]||[]).includes(x.id))); };

/* ---------- De un ejercicio de otra hoja a una pregunta corta ---------- */
const vis=p=>typeof p==='string'?p:p.t;
function convertir(it){
  switch (it.type){
    case 'opciones': return { opc:it.q, op:it.opts, ok:it.ok };
    case 'mismo': return { opc:`¿Cuál dice lo mismo que «${it.base}»?`, op:it.op, ok:it.ok };
    case 'azarOpc': return { opc:it.texto, op:['seguro','posible','imposible'], ok:['seguro','posible','imposible'].indexOf(it.ok) };
    case 'vf': return { opc:it.text, op:['Verdadero','Falso'], ok:it.ok?0:1 };
    case 'problema': return it.text.length>210 ? null : { abierta:true, texto:it.text, resp:it.resp };
    case 'pedidoKiosco': return { parts:[it.texto, ...(it.campos||[]).flatMap(([a,b])=>[a+(/\?$/.test(a)?'':':'),{ b:String(b).split(' / ')[0], w:Math.max(16,Math.min(50,String(b).split(' / ')[0].length*2)) }])] };
    case 'letras': { const i=it.hide[0], c=it.chars; return { let:[c.slice(0,i).join(''),c[i],c.slice(i+1).join('')], pista:it.clue||'' }; }
    case 'abierta': if (OPT.upper && /mayúscula/.test(it.text)) return null; return { abierta:true, texto:it.text, resp:it.ans||'' };
    case 'oracion': return { abierta:true, texto:'Ordená las palabras: '+it.words.join(' / '), resp:it.answer };
    default: return tkLarga(tkConvertir(it));
  }
}
const mezclar=l=>shuffle([...l]), clave=q=>(q.let&&q.let.join(''))||q.opc||q.texto||(q.parts||[]).map(p=>p&&p.b!==undefined?'_':vis(p)).join(' ');
/* n preguntas de un tema, sin repetir mientras alcancen */
function generar(x,n,sel0,ctx){
  const out=[], ya=new Set(), suma=l=>l.forEach(q=>{ if (!q) return; const k=clave(q); if (out.length<n && !ya.has(k)){ ya.add(k); out.push(q); } });
  if (x.lista) suma(mezclar(x.lista).map(t=>({ abierta:true, texto:t, resp:'' })));
  else if (x.id==='propias') suma(renglones(sel0.propias));
  else if (x.id==='banco') suma(mezclar(bancoFiltrado(sel0.bancoTema)).map(p=>({ abierta:true, texto:p.texto, resp:p.resp||'' })));
  else if (x.bancos){ const de=(act,fijo)=>bancosDe(x).flatMap(b=>correr({ act, fijo },Math.max(3,Math.ceil(n/2)),sel0,b)); const a=mezclar(de('vf',{corregir:'no'})), b=mezclar(de('completar',{modo:'definicion',banco:'no'})); for (let i=0;i<Math.max(a.length,b.length);i++) suma([b[i],a[i]]); }
  else for (let k=0;k<6 && out.length<n;k++) suma(correr(x,Math.min(40,n*2+4),sel0,ctx.bank));
  return out;
}
const renglones=t=>String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{ const [q,...r]=l.split('|'); return { abierta:true, texto:q.trim().slice(0,220), resp:(r.join('|')||'').trim() }; });
function correr(x,n,sel0,bank){
  const A=ACTIVITIES[x.act], sel={}, F=x.fijo||{}, S=x.sel||{}; A.groups.forEach(g=>{ sel[g.id]=Array.isArray(g.def)?[...g.def]:g.def; }); Object.assign(sel,S);
  if (OPT.grado){ const p=presetDe(x.act,OPT.grado); Object.keys(p).forEach(k=>{ if (k==='tipo' && Array.isArray(p[k])){ const q=p[k].filter(v=>!S.tipo||S.tipo.includes(v)); if (q.length) sel.tipo=q; } else sel[k]=p[k]; }); }
  const nv=sel0._n; if (nv && DIF[x.act] && DIF[x.act][nv]){ const d={...DIF[x.act][nv]}; delete d.tipo; Object.assign(sel,d); }
  Object.assign(sel,F);
  try{ const r=GEN[x.act](sel,n,{ bank, comp:null }); return (Array.isArray(r)?r:(r.items||[])).map(convertir); }catch(e){ return []; }
}

/* ---------- Armar las hojas ---------- */
const POR={ entrada:4, tarjeta:4, mini:8, marca:5 }, MAXP={ entrada:4, tarjeta:4, mini:2, marca:5 };
function armar(sel,count,ctx){
  const D=APOYOS.DIBUJO, temas=elegidos(sel), por=POR[sel.formato]||4, n=Math.min(count,MAXP[sel.formato]||4); let aviso='';
  if (!temas.length) aviso='Elegí al menos un tema: mientras tanto salen preguntas de «Lo que aprendí hoy».';
  if (temas.includes(T.propias) && !renglones(sel.propias).length) aviso='Escribí tus preguntas en «Mis preguntas», una por renglón.';
  if (temas.includes(T.banco) && !bancoFiltrado(sel.bancoTema).length) aviso='Tu banco de preguntas está vacío: agregá preguntas en «Mi banco de preguntas», acá abajo.';
  if (temas.some(x=>x.banco) && (!ctx.bank || !ctx.bank.entries.length)) aviso='Elegí un tema para las preguntas de palabras.';
  const un=OPT.apoyoAlumno?[OPT.apoyoAlumno]:(OPT.para||[]), nom=(un.length?un:sel.quien==='lista'?String(sel.nombres||'').split('\n'):[]).map(D.alDerecho).map(q=>q.slice(0,50)).filter(Boolean).slice(0,60);
  const hojas=Math.max(1,Math.ceil(nom.length/por)), tot=hojas*por, dis=sel.variantes==='distintos', L=temas.length?temas:[T.aprendi];
  if (!aviso && !dis && L.length>n) aviso=`Marcaste ${L.length} temas y cada ticket lleva ${n} ${n===1?'pregunta':'preguntas'}: elegí «Distintas en cada ticket» para que salgan todos.`;
  // cada tema aporta su parte; si son más temas que preguntas, van rotando de un ticket a otro
  const mazo=L.map(()=>[]), pide=L.map(()=>0), plan=Array.from({length:dis?tot:1},(_,t)=>Array.from({length:n},(_,k)=>{ const N=L.length, i=(n<N?t+k*Math.floor(N/n):t*n+k)%N; pide[i]++; return i; }).sort((a,b)=>a-b));
  L.forEach((x,i)=>{ if (pide[i]) mazo[i]=generar(x,pide[i],sel,ctx); });
  const va=L.map(()=>0), pregs=plan.map(p=>p.map(i=>mazo[i].length?mazo[i][va[i]++%mazo[i].length]:null).filter((q,j,a)=>q&&a.indexOf(q)===j));
  const rotulo=t=>[...new Set(plan[dis?t:0].map(i=>L[i].t))].join(' · '), base={ f:sel.formato||'entrada', dib:sel.dibujo||'animales', refl:sel.reflexion||'si', stk:sel.sticker==='si', titulo:D.limpio(sel.rotulo).slice(0,28)||'Ticket de salida', s:sel.s||0, largo:sel.alto!=='medio' };
  const items=Array.from({length:hojas},(_,h)=>({ type:'ticketHoja', d:{ ...base, pag:h, tk:Array.from({length:por},(_,j)=>{ const t=h*por+j; return { nombre:nom[t]||'', tema:rotulo(t), pregs:pregs[dis?t:0] }; }) } }));
  const r={ kind:'blocks', ap:true, cols:1, limpia:true, portada:true, sinTitulo:true, items, warn:aviso };
  if (!aviso){ faltaron=0; items.slice(0,dis?8:1).forEach(i=>dibujar([],i.d,false)); if (faltaron) r.warn='Con esas preguntas no entran tantas en cada ticket: salen las que entran. Probá con menos, con la tarjeta grande o sin el lugar para el sticker.'; }
  if (!dis) r.keyItems=[{ type:'ticketHoja', d:{ ...items[0].d, tk:items[0].d.tk.map(t=>({ ...t, nombre:'' })) } }];
  if (!pregs.some(p=>p.some(q=>q.op||q.let||q.resp||(q.parts||[]).some(z=>z&&z.b!==undefined)))){ r.sinRespuestas=true; r.keyItems=SIN_RESP; }
  return r;
}

/* ---------- Dibujo ---------- */
const LHF=.3528*1.5, TITA='#1b1b1b', SUAVE='#5b5b6b';
/* Mide (els=null) o dibuja una pregunta; ln: renglones para responder */
function preg(els,q,x,y,w,z,ln,key){
  const lh=z*LHF, base=z*.3528;
  if (q.abierta){
    const L=wrapText(q.texto,z,w), cy=y+L.length*lh;
    if (els){ L.forEach((u,j)=>els.push({t:'text',x,y:y+base+j*lh,s:z,str:u}));
      const R0=key&&q.resp?wrapText(q.resp,Math.min(9,z),(w-1)*.93):[];
      if (R0.length<=ln) for (let k=1;k<=ln;k++) els.push({t:'line',x1:x,y1:cy+k*6.3-.6,x2:x+w,y2:cy+k*6.3-.6,w:.25,c:'#888'});
      if (key && q.resp){ let rs=Math.min(9,z), R=wrapText(q.resp,rs,(w-1)*.93); while (R.length>ln && rs>5.5){ rs-=.5; R=wrapText(q.resp,rs,(w-1)*.93); } const sp=R.length>ln?(ln*6.3-1)/R.length:6.3; R.forEach((u,j)=>els.push({t:'text',x:x+.5,y:cy+(R.length>ln?sp*(j+.85):5+j*sp),s:rs,str:u,c:RED,b:true})); } }
    return L.length*lh+ln*6.3;
  }
  if (q.let){
    const [a,b,c]=q.let, g=z+2, k=Math.min(1,(w-1)/(measure(a,g)+6.5+measure(c,g))), s=g*k, by=y+base+lh*1.25, x1=x+measure(a,s), hu=6.5*k;
    if (els){ els.push({t:'text',x,y:y+base,s:z,str:q.pista}); if (a) els.push({t:'text',x,y:by,s,str:a}); els.push({t:'line',x1:x1+.6,y1:by+.9,x2:x1+hu-.6,y2:by+.9,w:.35,c:'#444'}); if (key) els.push({t:'text',x:x1+hu/2,y:by,s,str:b,a:'center',c:RED,b:true}); if (c) els.push({t:'text',x:x1+hu,y:by,s,str:c}); }
    return lh*2.25+1;
  }
  if (q.op){
    const L=wrapText(q.opc,z,w); let cx=x, fila=0; const r=z*.16, lo=lh*1.12;
    const pos=q.op.map(o=>{ const R=wrapText(String(o),z,w-r*2-2), a=r*2+1.6+Math.max(...R.map(u=>measure(u,z))); if (cx>x && cx+a>x+w){ cx=x; fila++; } const p={ R, x:cx, f:fila }; cx+=a+4; if (R.length>1){ fila+=R.length-1; cx=x+w; } return p; });
    if (els){ L.forEach((u,j)=>els.push({t:'text',x,y:y+base+j*lh,s:z,str:u}));
      pos.forEach((p,i)=>{ const by=y+L.length*lh+base+p.f*lo+.9, si=key&&i===q.ok; els.push({t:'rect',x:p.x,y:by-base*.36-r,w:2*r,h:2*r,r,stroke:si?RED:'#444',lw:.35,fill:si?RED:undefined}); p.R.forEach((u,j)=>els.push({t:'text',x:p.x+2*r+1.6,y:by+j*lo,s:z,str:u,c:si?RED:undefined,b:si})); }); }
    return L.length*lh+(fila+1)*lo+1.2;
  }
  const parts=q.parts.map(p=> p && p.b!==undefined ? { ...p, w:Math.min(Math.max(typeof p.w==='number'?p.w:30,key?measure(String(p.b),8)+2:0),w-1) } : typeof p==='string' ? p.replace(/\/ (\d)/g,'/$1') : p), L=fillLines(parts,w,z), la=lh*1.12;
  if (els) L.forEach((fila,j)=>{ const by=y+base+j*la; fila.forEach(k=>{ const kx=x+k.x; if (!k.blank){ els.push({t:'text',x:kx,y:by,s:z,str:k.t,b:!!k.bold}); return; }
    els.push({t:'line',x1:kx,y1:by+.9,x2:kx+k.tw,y2:by+.9,w:.3,c:'#444'}); if (key) els.push({t:'text',x:kx+k.tw/2,y:by,s:Math.min(z,z*(k.tw-1)/Math.max(1,measure(k.ans,z,true))),str:k.ans,a:'center',c:RED,b:true}); }); });
  return L.length*la+.8;
}
let faltaron=0;   // preguntas que no entraron en el último dibujo
/* Reparte las preguntas en el lugar que hay. Achica la letra hasta un tamaño que se lea; si no entran, deja las que entran */
function preguntas(els,l0,x,y,w,h,o){
  let l=l0.slice(), z=o.max, plan=null, ren=o.ren||2; const HU=3.2, num=q=>z*.62+1.2;
  /* La palabra más larga tiene que entrar en el renglón */
  const ancha=q=>Math.max(...(q.abierta?q.texto:q.op?q.opc+' '+q.op.map(s=>String(s).split(' ').map(u=>u+'mm').join(' ')).join(' '):q.parts?q.parts.map(p=>p&&p.b!==undefined?'':vis(p)).join(' '):'').split(/\s+/).map(u=>measure(u,z,true)));
  const probar=()=>{ const nc=Math.min(o.cols,l.length)||1, cw=(w-(nc-1)*5)/nc; if (l.some(q=>ancha(q)>cw-num())) return null; const alt=l.map(q=>preg(null,q,0,0,cw-num(),z,q.abierta?ren:0,o.key)), ix=l.map((q,i)=>i), suma=c=>c.reduce((t,i)=>t+alt[i]+HU,-HU); let col=[ix];
    if (nc===2) for (let k=1,m=1e9;k<l.length;k++){ const p=[ix.slice(0,k),ix.slice(k)], a=Math.max(...p.map(suma)); if (a<m-.1){ m=a; col=p; } }   // dos columnas parejas
    const us=col.map(suma); return us.every(u=>u<=h)?{ cw, col, us }:null; };
  while (l.length){ for (ren=o.ren||2;ren&&!plan;ren--) for (z=o.max;z>=o.min;z-=.5) if (plan=probar()) break; ren=plan?ren+1:1; if (!plan) z=o.min; if (plan || l.length===1) break; l=l.slice(0,-1); }
  faltaron+=l0.length-l.length;
  if (!plan){ z=Math.max(5,o.min); for (;z>=4;z-=.5) if (plan=probar()) break; if (!plan) return; }
  let n=0; plan.col.forEach((c,k)=>{ const ex=Math.max(0,(h-plan.us[k])/Math.max(1,c.length)); let qy=y;
    c.forEach(i=>{ const q=l[i], mas=q.abierta?Math.min(o.extra||2,Math.floor(ex/6.3)):0, ln=q.abierta?ren+mas:0, px=x+k*(plan.cw+5); els.push({t:'text',x:px,y:qy+z*.3528,s:z,str:(i+1)+'.',b:true,c:o.num}); qy+=preg(els,q,px+num(),qy,plan.cw-num(),z,ln,o.key)+HU+Math.min(o.aire||14,ex-mas*6.3); n++; }); });
}
const REFL={ si:['¿Cómo me fue?',[['Lo entendí','#8FD3A5'],['Más o menos','#FFD95A'],['Necesito ayuda','#FF9F8F']]], todavia:['¿Cómo me salió?',[['Ya lo puedo explicar','#8FD3A5'],['Me sale con ayuda','#FFD95A'],['Todavía no me sale','#FF9F8F']]], emo:['¿Cómo me voy hoy?',[['Con alegría','e_alegria'],['Con calma','e_calma'],['Con tristeza','e_tristeza'],['Con enojo','e_enojo']]] };
/* Autoevaluación en columna o en fila */
function reflexion(els,k,x,y,w,fila,z=8.5){
  const R=REFL[k]; if (!R) return; const paso=k==='emo'?6.2:7.2;
  const item=(t,c,ix,iy,iw)=>{ const im=c[0]!=='#';  els.push({t:'rect',x:ix,y:iy-2.3,w:4.4,h:4.4,r:2.2,stroke:'#444',lw:.4,fill:im?'#ffffff':colorDib(c)}); let tx=ix+6; if (im&&!fila){ els.push({t:'img',dib:c,x:ix+5.4,y:iy-2.9,w:5.6,h:5.6}); tx+=6.2; } if (measure(t,z)>iw-(tx-ix)-.5) t=({ 'Ya lo puedo explicar':'Lo explico', 'Me sale con ayuda':'Con ayuda', 'Todavía no me sale':'Todavía no', 'Con alegría':'Alegría', 'Con calma':'Calma', 'Con tristeza':'Tristeza', 'Con enojo':'Enojo', 'Necesito ayuda':fila?'Ayuda':t })[t]||t; const s=Math.min(z,z*(iw-(tx-ix)-.5)/Math.max(1,measure(t,z))); els.push({t:'text',x:tx,y:iy+z*.3528*.36,s,str:t}); };
  if (fila){ const l=R[1], a=w/l.length; l.forEach(([t,c],i)=>item(t,c,x+i*a,y+1,a-1)); return; }
  els.push({t:'text',x:x+w/2,y,s:Math.min(z+.5,(z+.5)*w/Math.max(1,measure(R[0],z+.5,true))),str:R[0],a:'center',b:true}); R[1].forEach(([t,c],i)=>item(t,c,x,y+5.6+i*paso,w));
}
const AULA=['tunica','mate','lapiz','sol','cuaderno','tortafrita','goma','ceibo','mochila','termo'];
function dibujar(els,d,key){
  const D=APOYOS.DIBUJO, S=APOYOS.STICKERS_DIB, COLS=S.PAL, f=d.f; let extra=[];
  const tx=(str,x,y,s,o={})=>{ const m=o.w?Math.min(s,s*o.w/Math.max(1,measure(str,s,o.b!==false,o.f||'baloo'))):s; extra.push({t:'text',x,y,s:m,str,a:o.a||'center',b:o.b!==false,f:o.f===''?undefined:'baloo',c:o.c||TITA}); };
  const d0=d; d=key?{ ...d0, titulo:'Respuestas' }:d0;
  /* Temas: si no entran con una letra que se lea, «Varios temas» */
  const tema=(t,w,z,f)=>measure(t,z,true,f)<=w*1.35 ? t : 'Varios temas';
  const sobre=c=>sin||DISENO.BN()||c===COLS[1]?TITA:'#ffffff';
  const lin=(x1,y1,x2,y2,w=.3,c='#555',dash)=>extra.push({t:'line',x1,y1,x2,y2,w,c,dash:!!dash});
  const campo=(t,v,x,y,w,z=9)=>{ tx(t,x,y,z,{a:'left',f:'',c:SUAVE}); const a=measure(t,z,true)+1.6; if (v) tx(v,x+a,y,z+2.5,{a:'left',w:w-a}); else lin(x+a,y+.9,x+w,y+.9); };
  const lista=d.dib==='aula'?AULA:S.animales, bicho=(j,x,y,e)=>{ if (d.dib!=='no') D.pos(x,y,e,0,()=>S.dib(lista[(j+d.pag*d.tk.length+d.s%lista.length)%lista.length])); };
  const sticker=(x,y,r)=>{ for (let i=0;i<36;i+=2){ const a=i*Math.PI/18, b=(i+1.1)*Math.PI/18; lin(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),.35,'#8a8fa0'); } tx('Lugar para',x,y-.4,8.5,{f:'',b:false,c:SUAVE}); tx('tu sticker',x,y+3.4,8.5,{f:'',b:false,c:SUAVE}); };
  const pr=(t,x,y,w,h,o)=>preguntas(extra,t.pregs,x,y,w,h,{ key, ...o });
  const col=j=>COLS[(j+d.pag*3+d.s%7)%COLS.length], sin=d.dib==='no', rf=d.refl!=='no', emo=d.refl==='emo';
  D.hoja(els,{ lw:.62, col:!DISENO.BN(), s:d.s },()=>{
   if (f==='entrada') d.tk.forEach((t,j)=>{ const x=9,y=8.5+j*70.5,w=192,h=67,c=col(j),px=x+146,R=3.6, arco=(cx,cy,a,b)=>D.el(cx,cy,R,R,a,b,12);
      S.corte(()=>D.p([...D.el(x+w-5,y+5,5,5,-90,0,6),...D.el(x+w-5,y+h-5,5,5,0,90,6),...arco(px,y+h,0,-180),...D.el(x+5,y+h-5,5,5,90,180,6),...D.el(x+5,y+5,5,5,180,270,6),...arco(px,y,180,0)],'#ffffff',0));
      D.r(x+2.5,y+2.5,139,13,4,sin?'#ffffff':c[0],1); lin(px,y+R+1,px,y+h-R-1,.5,'#8a8fa0',true);
      if (!sin) D.p([...D.el(x+w-6.5,y+6.5,4,4,-90,0,6),...D.el(x+w-6.5,y+h-6.5,4,4,0,90,6),[px+5.5,y+h-2.5],[px+5.5,y+2.5]],c[1],.7);
      const tc=sobre(c); tx(d.titulo,x+7,y+11.4,20,{a:'left',w:80,c:tc}); tx(tema(t.tema,48,10.5,'baloo'),x+137,y+10.9,10.5,{a:'right',w:48,c:tc});
      campo('Nombre:',t.nombre,x+5,y+22.5,92); campo('Fecha:','',x+103,y+22.5,37);
      pr(t,x+5,y+27.5,135,h-31,{ cols:2, max:11, min:7.5, num:sin?TITA:S.osc(c[0]), extra:1, aire:8 });
      const sx=px+8.5, sw=w-146-12.5, cx=sx+sw/2; if (d.stk){ sticker(cx,y+(emo?17.8:19.5),emo?13.2:14.5); } else { bicho(j,cx,y+(rf?(emo?17.5:18.5):33),rf?(emo?.24:.27):.36); if (sin&&rf){ if (t.nombre) tx(t.nombre,cx,y+18,12,{w:sw}); else { tx('Nombre:',sx,y+14,9,{a:'left',f:'',c:SUAVE}); lin(sx,y+22,sx+sw,y+22); } } }
      if (rf) reflexion(extra,d.refl,sx,y+(emo?37:40),sw,false,8.5); });
   else if (f==='tarjeta') d.tk.forEach((t,j)=>{ const x=7+(j%2)*99,y=7.5+Math.floor(j/2)*142,w=97,h=140,c=col(j);
      S.corte(()=>D.r(x,y,w,h,6,'#ffffff',0)); D.r(x+2.5,y+2.5,w-5,24,5,sin?'#ffffff':c[0],1); const tc=sobre(c), tw=sin?w-16:w-41;
      tx(d.titulo,x+8,y+13.2,21,{a:'left',w:tw,c:tc}); tx(tema(t.tema,tw,11,'baloo'),x+8,y+21,11,{a:'left',w:tw,c:tc}); if (!sin){ D.c(x+w-17,y+15.5,12.5,c[1],1); bicho(j,x+w-17,y+15.8,.245); }
      campo('Nombre:',t.nombre,x+6,y+35.5,w-12,10); campo('Fecha:','',x+6,y+43,50,10);
      const ab=d.stk||rf?34:4; pr(t,x+6,y+49.5,w-12,h-49.5-ab-3,{ cols:1, max:12, min:8, num:sin?TITA:S.osc(c[0]), extra:2, aire:12 });
      if (ab>4) lin(x+6,y+h-ab,x+w-6,y+h-ab,.25,'#bbb'); if (rf) reflexion(extra,d.refl,x+7,y+h-ab+6.5,d.stk?50:w-14,false,9.5); if (d.stk) sticker(rf?x+w-22:x+w/2,y+h-17.5,14.5); });
   else if (f==='mini') d.tk.forEach((t,j)=>{ const x=7+(j%2)*99,y=7+Math.floor(j/2)*71,w=97,h=69.5,c=col(j);
      S.corte(()=>D.r(x,y,w,h,5,'#ffffff',0)); D.r(x+2,y+2,w-4,10.5,3.6,sin?'#ffffff':c[0],.9); const tc=sobre(c);
      tx(d.titulo,x+5.5,y+9.2,15,{a:'left',w:sin?46:42,c:tc}); tx(tema(t.tema,sin?36:25,9,'baloo'),x+(sin?w-6:w-21.5),y+8.8,9,{a:'right',w:sin?36:25,c:tc}); if (!sin){ D.c(x+w-11.5,y+10.5,8.4,c[1],.9); bicho(j,x+w-11.5,y+10.7,.165); }
      campo('Nombre:',t.nombre,x+5,y+(sin?19:20.5),sin?w-10:w-27); pr(t,x+5,y+25,w-10,h-25-(rf?10.5:4),{ cols:1, max:11, min:8, num:sin?TITA:S.osc(c[0]), extra:2, aire:6, ren:1 });
      if (rf){ lin(x+5,y+h-9,x+w-5,y+h-9,.25,'#bbb'); reflexion(extra,d.refl,x+5,y+h-5.4,w-10,true,8); } });
   else d.tk.forEach((t,j)=>{ const sw=39,x=7.5+j*sw,y=7.5,h=d.largo?282:200,c=col(j),cx=x+sw/2; if (!j) lin(x,y,x,y+h,.3,'#9aa3b5',true); lin(x+sw,y,x+sw,y+h,.3,'#9aa3b5',true); [y,y+h].forEach(k=>lin(x,k,x+sw,k,.3,'#9aa3b5',true));
      const ca=sin?17:46; D.r(x+2.5,y+3,sw-5,ca,5,sin?'#ffffff':c[0],1); const tc=sobre(c); if (!sin){ D.c(cx,y+18,13,c[1],1); bicho(j,cx,y+18.3,.25); }
      const P=D.limpio(d.titulo).split(' '), k=Math.ceil(P.length/2)-(P.length===3?1:0), l1=P.length>1?[P.slice(0,k).join(' '),P.slice(k).join(' ')]:[d.titulo]; l1.forEach((u,i)=>tx(u,cx,y+(sin?10.5:38.2)+(l1.length>1?i*6.2:3),15,{w:sw-9,c:tc}));
      let cy=y+ca+8; (l=>l.length>2?['Varios temas']:l)(wrapText(t.tema,8,sw-7)).forEach((u,i)=>tx(u,cx,cy+i*3.5,8,{f:'',b:false,c:SUAVE,w:sw-7})); cy+=10.5;
      tx('Nombre:',x+3.5,cy,9,{a:'left',f:'',c:SUAVE}); if (t.nombre) { const P=t.nombre.split(' '), k=Math.ceil(P.length/2); if (P.length>1 && measure(t.nombre,9.5,true,'baloo')>sw-7){ tx(P.slice(0,k).join(' '),x+3.5,cy+4.4,10,{a:'left',w:sw-7}); tx(P.slice(k).join(' '),x+3.5,cy+8.4,10,{a:'left',w:sw-7}); } else tx(t.nombre,x+3.5,cy+5.4,11.5,{a:'left',w:sw-7}); } else lin(x+3.5,cy+6.5,x+sw-3.5,cy+6.5); campo('Fecha:','',x+3.5,cy+13.5,sw-7); cy+=20;
      const ab=(rf?(d.refl==='emo'?34:31):0)+(d.stk?34:0); pr(t,x+3.5,cy,sw-7,y+h-ab-4-cy,{ cols:1, max:11, min:7.5, num:sin?TITA:S.osc(c[0]), extra:3, aire:26 });
      let ry=y+h-ab; if (d.stk){ sticker(cx,ry+16,14.5); ry+=34; } if (rf){ lin(x+3.5,ry,x+sw-3.5,ry,.25,'#bbb'); reflexion(extra,d.refl,x+3.5,ry+5.5,sw-7,false,8.5); } });
   extra.forEach(D.mas); });
}

/* ---------- Opciones ---------- */
function instalar(){
  const { uni }=APOYOS.kit, multi=(id,label,l,def)=>({ id, label, type:'multi', libre:true, def, get options(){ return l.filter(vale).map(x=>({ v:x.id, t:x.t })); } });
  const con=(k,id)=>s=>(s[k]||[]).includes(id);
  ACTIVITIES.tickets={ title:'Tickets de salida', consigna:'', single:true, cols:1, count:{ label:'Preguntas en cada ticket', options:[1,2,3,4,5], def:2 }, groups:[
    uni('formato','Formato',[['entrada','Entrada con talón (4 por hoja)'],['tarjeta','Tarjeta grande (4 por hoja)'],['mini','Mini (8 por hoja, hasta 2 preguntas)'],['marca','Marcapáginas (5 por hoja)']]),
    multi('temas','Matemática',MATE,[]), multi('temLen','Lengua',LEN,[]), multi('temCie','Ciencias y Uruguay',CIE,[]), multi('temMas','Para cualquier clase',MAS,['aprendi']),
    { id:'bancoTema', label:'Preguntas de este tema', type:'single', options:[{v:'todos',t:'Todos los temas'}], def:'todos', showIf:con('temMas','banco') },
    { id:'propias', label:'Mis preguntas', type:'texto', rows:5, placeholder:'¿Qué es una fracción?\nEscribí un verbo en pasado | por ejemplo: corrió', help:'Una por renglón. Si querés, escribí la respuesta después de una barra ( | ): aparece en la hoja de respuestas.', def:'', showIf:con('temMas','propias') },
    { id:'tema', label:'Tema para las preguntas de palabras', type:'bank', def:'b-digestivo', showIf:s=>MAS.some(x=>x.banco && (s.temMas||[]).includes(x.id)) },
    uni('variantes','Las preguntas son',[['iguales','Iguales para todos'],['distintos','Distintas en cada ticket']]),
    uni('quien','Nombres',[['lista','Con el nombre de cada alumno'],['blanco','Para completar a mano (una hoja para fotocopiar)']]),
    { id:'nombres', label:'Lista', type:'texto', rows:4, def:'', placeholder:'Uno por renglón', showIf:s=>s.quien!=='blanco' },
    uni('reflexion','Para pensar cómo me fue',[['si','Lo entendí, más o menos, necesito ayuda'],['todavia','Ya lo puedo explicar, con ayuda, todavía no'],['emo','¿Cómo me voy hoy? (emociones)'],['no','No agregar']]),
    { ...uni('sticker','Lugar para pegar un sticker mini',[['no','No'],['si','Sí']]), showIf:s=>s.formato!=='mini' },
    uni('dibujo','Dibujos',[['animales','Animales de Uruguay'],['aula','Cosas del aula y de acá'],['no','Sin dibujos (menos tinta)']]),
    { id:'rotulo', label:'Título', type:'texto', rows:1, def:'', placeholder:'Ticket de salida', help:'Podés cambiarlo, por ejemplo: «Ticket de entrada» o «Ticket de lectura».' },
    { ...uni('alto','Largo del marcapáginas',[['completo','Largo (28 cm)'],['medio','Mediano (20 cm)']]), showIf:s=>s.formato==='marca' } ] };
  GEN.tickets=armar;
  DESC.tickets='Preguntas cortas para responder antes de irse, de todos los espacios, con el nombre de cada alumno. Cuatro formatos para recortar.';
  BLOCKS.ticketHoja={ full:true, h:()=>areaAvail(false), draw(els,it,idx,x,y,w,key){ dibujar(els,it.d,key); } };
}
/* «Cambiar los ejercicios» también cambia los dibujos */
document.addEventListener('click',e=>{ if (e.target.closest && e.target.closest('#regen') && state.activity==='tickets') cur().sel.s=1+Math.floor(Math.random()*1e6); },true);
return { instalar, TODOS };
})();
