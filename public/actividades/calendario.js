/* «Calendario del mes» (Mi aula): hoja apaisada, un mes por hoja, vacía o con cumpleaños, feriados y fechas propias.
   Los cumpleaños y las fechas se guardan aparte de las opciones de la hoja (hojas-calendario, va en la copia de seguridad) y por grupo:
   { id, g:grupo, t:'c', a:alumno|'' , n:nombre, dia:'05-12' }  ·  { id, g:grupo, t:'f', n:texto, desde:'2027-05-12', hasta:'' } */
(function(){
'use strict';
const CLAVE='hojas-calendario', ID='calendarioMes', AN=297, AL=210;
const { def, uni }=APOYOS.kit, limpio=t=>String(t||'').replace(/\s+/g,' ').trim(), z=n=>String(n).padStart(2,'0');
const MES='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Setiembre Octubre Noviembre Diciembre'.split(' ');
const DIAS='Lunes Martes Miércoles Jueves Viernes Sábado Domingo'.split(' ');
/* color de la franja y dos dibujos por mes, según las estaciones de acá */
const ESTILO=[['#1E88C7','playa','sandia'],['#8E44C9','payaso','guitarra'],['#D9532C','escuela','lapiz'],['#B9651B','arbol','libro'],['#4A6FB5','paraguas','nube'],['#2F7F86','taza','bota'],
  ['#3F5FC0','leon','dado'],['#C7417B','globo','yoyo'],['#2E9152','flor','mariposa'],['#C0562F','barco','pajaro'],['#7A57C8','girasol','abeja'],['#C93A3A','estrella','sol']];
/* los mismos datos que src/datos/calendario.ts */
const FERIADOS={ 2027:{ '01-01':'Año Nuevo','01-06':'Día de los Niños (Reyes)','02-08':'Carnaval','02-09':'Carnaval','03-25':'Semana de Turismo','03-26':'Semana de Turismo','04-19':'Desembarco de los Treinta y Tres Orientales','05-01':'Día de los Trabajadores','05-17':'Batalla de Las Piedras','06-19':'Natalicio de José Artigas','07-18':'Jura de la Constitución','08-25':'Declaratoria de la Independencia','10-11':'Día de la Diversidad Cultural','11-02':'Día de los Difuntos','12-25':'Navidad' } };
const FIJOS={ '01-01':'Año Nuevo','05-01':'Día de los Trabajadores','07-18':'Jura de la Constitución','08-25':'Declaratoria de la Independencia','12-25':'Navidad' };
const CLASES={ 2027:{ dias:{ '03-01':'Empiezan las clases','12-17':'Último día de clases' }, sin:[['03-22','03-26','Semana de Turismo'],['06-28','07-02','Vacaciones de invierno'],['09-20','09-24','Vacaciones de primavera']] } };
const EFEMERIDES={ '03-08':'Día de la Mujer','03-22':'Día del Agua','04-19':'Desembarco de los Treinta y Tres Orientales','04-23':'Día del Libro','05-18':'Batalla de Las Piedras','06-05':'Día del Medio Ambiente','06-19':'Natalicio de José Artigas','07-18':'Jura de la Constitución','08-25':'Declaratoria de la Independencia','09-21':'Día de la Primavera','10-12':'Día de la Diversidad Cultural','12-10':'Día de los Derechos Humanos' };

/* ---------- Lo guardado ---------- */
let DATOS=[], borrar=null;
const grupoAhora=()=> LISTA.id || (LISTA.grupo ? 'n:'+LISTA.grupo : '');
const alumnos=()=>LISTA.nombres.map((n,i)=>({ id:(LISTA.ids||[])[i]||n, nombre:n }));
function guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify(DATOS)); }catch(e){ flash('No se pudieron guardar las fechas en este navegador.','err'); } }
function leer(){
  try{ const v=JSON.parse(localStorage.getItem(CLAVE)||'[]'); DATOS=(Array.isArray(v)?v:[]).filter(o=>o && o.id && typeof o.n==='string' && (o.t==='c' ? /^\d\d-\d\d$/.test(o.dia) : /^\d{4}-\d\d-\d\d$/.test(o.desde))); }catch(e){ DATOS=[]; }
  const g=grupoAhora(); let cambio=false;   // lo anotado antes de cargar la lista pasa al grupo de ahora
  if (g) DATOS.forEach(o=>{ if (o.g!==g && (!o.g || o.g==='n:'+LISTA.grupo)){ o.g=g; cambio=true; } });
  if (cambio) guardar();
}
const mios=t=>{ const g=grupoAhora(); return DATOS.filter(o=>o.t===t && (o.g||'')===g); };
/* cumpleaños del grupo de ahora, con el nombre como está hoy en la lista */
function cumples(solo){
  const A=alumnos(), porId=new Map(A.map(a=>[a.id,a.nombre])), L=mios('c').filter(c=>!c.a||porId.has(c.a)).map(c=>({ dia:c.dia, n:c.a?porId.get(c.a):c.n, libre:!c.a }));
  const todos=A.map(a=>a.nombre).filter(limpio), corto=todos.length<=60 ? APOYOS.DIBUJO.soloNombres(todos) : null;
  const breve=n=>corto && corto.length===todos.length ? corto[todos.indexOf(n)] : entero(n), entero=n=>{ const m=limpio(n).split(',').map(limpio).filter(Boolean); return m.length===2 ? m[1]+' '+m[0] : limpio(n); };
  return L.map(c=>c.libre ? { dia:c.dia, n:limpio(c.n), corto:limpio(c.n) } : { dia:c.dia, n:solo?breve(c.n):entero(c.n), corto:breve(c.n) }).sort((a,b)=>a.dia.localeCompare(b.dia)||a.n.localeCompare(b.n,'es'));
}

/* ---------- Pantallas para cargar ---------- */
const nodo=(t,c,x)=>{ const e=document.createElement(t); if (c) e.className=c; if (x!==undefined) e.textContent=x; return e; };
const boton=(t,f,c)=>{ const b=nodo('button','mini'+(c?' '+c:''),t); b.type='button'; b.onclick=f; return b; };
function campo(rotulo,tipo,ph){ const l=nodo('label','field',rotulo), i=nodo('input'); i.type=tipo; if (ph) i.placeholder=ph; if (tipo==='text') i.maxLength=60; l.append(i); return [l,i]; }
const nuevo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const listo=()=>{ guardar(); renderOptions(); regenerate(); };
const DEL=[31,29,31,30,31,30,31,31,30,31,30,31];
/* día y mes de una persona; avisa solo cuando están los dos (o ninguno) */
function diaYMes(nombre,valor,alCambiar){
  const caja=nodo('span','cal-dm'), d=nodo('select'), m=nodo('select'); d.setAttribute('aria-label','Día del cumpleaños de '+nombre); m.setAttribute('aria-label','Mes del cumpleaños de '+nombre);
  const op=(s,v,t)=>{ const o=nodo('option','',t); o.value=v; s.append(o); };
  op(d,'','Día'); for (let i=1;i<=31;i++) op(d,z(i),String(i)); op(m,'','Mes'); MES.forEach((t,i)=>op(m,z(i+1),t));
  if (valor){ m.value=valor.slice(0,2); d.value=valor.slice(3); }
  d.onchange=m.onchange=()=>{ if (m.value && +d.value>DEL[+m.value-1]){ flash(`${MES[+m.value-1]} no tiene día ${+d.value}.`,'err'); d.value=''; } alCambiar(d.value&&m.value ? m.value+'-'+d.value : '', !d.value&&!m.value); };
  caja.append(d,m); return caja;
}
function panelCumples(wrap){
  const caja=nodo('div','obras'), todos=alumnos(), g=grupoAhora(), cuenta=nodo('p','help');
  const contar=()=>{ const n=mios('c').filter(c=>c.a&&todos.some(a=>a.id===c.a)).length; cuenta.textContent= n ? `${n} de ${todos.length} con la fecha cargada${LISTA.grupo?' en '+LISTA.grupo:''}. Se guardan solas y sirven para todos los meses.` : 'Elegí el día y el mes de cada uno. Se cargan una sola vez y quedan guardados.'; };
  const fila=(nombre,ctrl,extra)=>{ const li=nodo('li'); li.append(nodo('span','cal-n',nombre),ctrl); if (extra) li.append(extra); return li; };
  if (todos.length){
    contar(); caja.append(cuenta); const ul=nodo('ul','cal-lista');
    todos.forEach(a=>{ const c=mios('c').find(x=>x.a===a.id);
      ul.append(fila(a.nombre,diaYMes(a.nombre,c&&c.dia,(v,vacio)=>{ const q=mios('c').find(x=>x.a===a.id);
        if (v){ if (q){ q.dia=v; q.n=a.nombre; } else DATOS.push({ id:'cu-'+g+'-'+a.id, g, t:'c', a:a.id, n:a.nombre, dia:v }); } else if (vacio && q) DATOS=DATOS.filter(x=>x!==q); else return;
        guardar(); contar(); regenerate(); }))); });
    caja.append(ul);
  } else caja.append(nodo('p','help','Si cargás la lista en «Mis grupos», los nombres aparecen acá solos. También podés escribirlos uno por uno:'));
  // otras personas: docentes, practicantes o, sin lista, los alumnos
  const otros=mios('c').filter(c=>!c.a);
  if (otros.length){ const ul=nodo('ul','cal-lista'); otros.forEach(c=>ul.append(fila(c.n,diaYMes(c.n,c.dia,v=>{ if (v){ c.dia=v; guardar(); regenerate(); } }),boton('Quitar',()=>{ DATOS=DATOS.filter(x=>x!==c); listo(); },'danger')))); caja.append(ul); }
  const [l,n]=campo(todos.length?'Agregar a otra persona (docente, practicante…)':'Nombre','text','Ej.: Maestra Ana'); let dia=''; const dm=diaYMes('la persona nueva','',v=>{ dia=v; });
  caja.append(l,dm,boton('Agregar cumpleaños',()=>{ const t=limpio(n.value); if (!t||!dia){ flash(t?'Elegí el día y el mes.':'Escribí el nombre.','err'); return; } DATOS.push({ id:'cu-'+nuevo(), g, t:'c', a:'', n:t, dia }); listo(); flash(`Quedó anotado el cumpleaños de ${t}.`,'ok'); },'primary'));
  wrap.append(caja);
}
const corta=f=>`${+f.slice(8)}/${+f.slice(5,7)}/${f.slice(0,4)}`;
function panelFechas(wrap,P){
  const caja=nodo('div','obras'), [l1,n]=campo('Qué pasa ese día','text','Ej.: Salida al museo'), [l2,d]=campo('Día','date'), [l3,h]=campo('Hasta (solo si dura varios días)','date');
  const m=Number(P.sel.mes)||new Date().getMonth()+1; d.value=`${P.sel.anio}-${z(m)}-01`;
  caja.append(l1,l2,l3,boton('Agregar fecha',()=>{ const t=limpio(n.value); if (!t||!d.value){ flash(t?'Elegí el día.':'Escribí qué pasa ese día.','err'); return; }
    if (h.value && h.value<d.value){ flash('La fecha de fin es anterior a la de inicio.','err'); return; }
    DATOS.push({ id:'fe-'+nuevo(), g:grupoAhora(), t:'f', n:t, desde:d.value, hasta:h.value&&h.value!==d.value?h.value:'' }); listo(); flash(`«${t}» quedó en el calendario.`,'ok'); },'primary'));
  const L=mios('f').sort((a,b)=>a.desde.localeCompare(b.desde));
  if (L.length){ const ul=nodo('ul','cal-lista'); L.forEach(f=>{ const li=nodo('li'); li.append(nodo('span','cal-n',`${corta(f.desde)}${f.hasta?' al '+corta(f.hasta):''} · ${f.n}`),boton(borrar===f.id?'Tocá de nuevo para quitar':'Quitar',()=>{ if (borrar!==f.id){ borrar=f.id; renderOptions(); return; } DATOS=DATOS.filter(x=>x!==f); borrar=null; listo(); },'danger')); ul.append(li); }); caja.append(ul); }
  wrap.append(caja);
}

/* ---------- Las hojas ---------- */
function infoDel(f,sel,cu){   // f: '2027-05-12'
  const r={ cumple:[], cortos:[], fer:'', sin:'', otros:[] }; if (sel.lleva!=='info') return r;
  const q=sel.info||[], a=+f.slice(0,4), md=f.slice(5), bis=new Date(a,2,0).getDate()===29;
  if (q.includes('cumples')){ const l=cu.filter(c=>c.dia===md||(c.dia==='02-29'&&!bis&&md==='02-28')); r.cumple=l.map(c=>c.n); r.cortos=l.map(c=>c.corto); }
  if (q.includes('feriados')) r.fer=(FERIADOS[a]||FIJOS)[md]||'';
  const C=CLASES[a]; if (C && q.includes('clases')){ const s=C.sin.find(s=>s[0]<=md&&md<=s[1]); if (s) r.sin=s[2]; if (C.dias[md]) r.otros.push(C.dias[md]); }
  if (q.includes('efemerides') && EFEMERIDES[md] && EFEMERIDES[md]!==r.fer) r.otros.push(EFEMERIDES[md]);
  if (q.includes('mias')) mios('f').forEach(e=>{ if (e.desde<=f && f<=(e.hasta||e.desde)) r.otros.push(e.n); });
  if (r.sin===r.fer) r.sin=r.sin&&!r.fer?r.sin:(r.fer?'-':'');   // «-»: se pinta igual, sin repetir el texto
  return r;
}
function hojas(sel){
  const anio=Number(sel.anio), cu=cumples(sel.nombres!=='completo'), n=sel.finde==='no'?5:7, meses= sel.mes==='todos' ? MES.map((_,i)=>i+1) : sel.mes==='lectivo' ? [3,4,5,6,7,8,9,10,11,12] : [Number(sel.mes)];
  return meses.map(m=>{
    const ini=(new Date(anio,m-1,1).getDay()+6)%7, nd=new Date(anio,m,0).getDate(), filas=[], fuera=[];
    for (let s=0; s*7<ini+nd; s++){ const fila=DIAS.slice(0,n).map((_,k)=>{ const d=new Date(anio,m-1,1-ini+s*7+k), f=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`, de=d.getMonth()===m-1; return { d:d.getDate(), de, ...(de?infoDel(f,sel,cu):{ cumple:[], fer:'', sin:'', otros:[] }) }; });
      if (fila.some(c=>c.de)) filas.push(fila); }
    if (n===5) for (let d=1; d<=nd; d++){ const k=(ini+d-1)%7; if (k>4) infoDel(`${anio}-${z(m)}-${z(d)}`,sel,cu).cumple.forEach(x=>fuera.push(`${x} (${DIAS[k].toLowerCase()} ${d})`)); }
    return { m, anio, n, filas, fuera, sinNum:sel.lleva==='blanco', notas:sel.notas==='si', clase:sel.clase==='no'?'':(limpio(LISTA.grupo)||limpio(OPT.esc.grupo)).slice(0,26) };
  });
}
/* Torta con velitas, de t milímetros de lado */
function torta(els,x,y,t,BN){
  const T=DISENO.TINTA, lw=BN?.3:.45, R=(a,b,w,h,r,f)=>els.push({ t:'rect', x:x+a*t, y:y+b*t, w:w*t, h:h*t, r:r*t, fill:BN?'#ffffff':f, stroke:T, lw });
  [.27,.47,.67].forEach((a,i)=>{ R(a,.17,.07,.23,.01,['#8CC8FF','#FFD84D','#A5E0A0'][i]); els.push({ t:'poly', x:x+(a-.02)*t, y:y, w:.11*t, h:.16*t, pts:[[.5,0],[.95,.6],[.7,1],[.3,1],[.05,.6]], fill:BN?'#ffffff':'#FF9F43', stroke:T, lw:lw*.8 }); });
  R(.17,.39,.66,.27,.05,'#FFF3D6'); R(.05,.62,.9,.33,.05,'#FF8FB1');
  els.push({ t:'poly', x:x+.05*t, y:y+.62*t, w:.9*t, h:.2*t, pts:[[.03,0],[.97,0],[1,.45],[.92,.95],[.8,.55],[.67,1],[.54,.5],[.4,.95],[.27,.5],[.13,1],[0,.45]], fill:'#ffffff', stroke:T, lw:lw*.8 });
}
function dibujar(els0,d){
  const els=[], BN=DISENO.BN(), N=DISENO.NUMS, T=DISENO.TINTA, B='baloo', lw=BN?.45:.8, [color,d1,d2]=ESTILO[d.m-1], grande=Math.min(1.15,Math.max(1,OPT.scale||1));
  const claro=(c,k)=>BN?'#ffffff':DISENO.mezcla(c,'#ffffff',k);
  const rect=(x,y,w,h,r,fill,o={})=>els.push({ t:'rect', x, y, w, h, r, fill, stroke:T, lw, ...o });
  const txt=(s,x,y,sz,max,o={})=>els.push({ t:'text', str:String(s), x, y, s:DISENO.cabe(String(s),sz,max,o.b,o.f), ...o });
  /* franja con el mes y el año */
  const X=10, A=AN-20; if (!BN) rect(X+2,8,A,21,5,'#FFC93C',{ stroke:undefined }); rect(X,6,A,21,5,BN?'#ffffff':color);
  const cm=BN?T:'#ffffff'; txt(MES[d.m-1],X+8,21.6,46,d.clase?105:150,{ b:true, f:B, c:cm, fijo:true });
  [d1,d2].forEach((q,i)=>{ const cx=X+A-62-i*21; rect(cx-9,7.5,18,18,9,'#ffffff',{ lw:lw*.8 }); els.push({ t:'img', dib:q, x:cx-6.6, y:9.9, w:13.2, h:13.2 }); });
  rect(X+A-47,9.5,41,14,7,BN?'#ffffff':'#FFD84D',{ lw:lw*.8 }); txt(d.anio,X+A-26.5,20.4,32,34,{ a:'center', b:true, f:B, c:T, fijo:true });
  if (d.clase){ rect(X+122,10.5,58,12,6,'#ffffff',{ lw:lw*.8 }); txt(d.clase,X+151,18.3,15,50,{ a:'center', b:true }); }
  /* días de la semana y cuadrícula */
  const y0=32, hc=8.5, y1=y0+hc, pie=d.notas?(d.fuera.length?178:175):d.fuera.length?185:193.5, cw=A/d.n, rh=(pie-y1)/d.filas.length;
  const fondo=(x,y,w,h,f)=>els.push({ t:'rect', x, y, w, h, fill:f });
  for (let k=0;k<d.n;k++){ fondo(X+k*cw,y0,cw,hc,BN?'#ffffff':k<5?N[k]:'#D9DEE8'); txt(DIAS[k],X+(k+.5)*cw,y0+6.1,14,cw-4,{ a:'center', b:true }); if (k>4&&!BN) fondo(X+k*cw,y1,cw,pie-y1,'#F3F5F9'); }
  d.filas.forEach((fila,f)=>fila.forEach((c,k)=>{
    const x=X+k*cw, y=y1+f*rh;
    if (!c.de){ if (!d.sinNum) txt(c.d,x+cw-2.2,y+5.6,12,10,{ a:'right', b:true, c:'#b3b8c2' }); return; }
    const fest=c.cumple.length>0;
    if (!BN){ if (c.fer) fondo(x,y,cw,rh,'#FFE3DE'); else if (fest) fondo(x,y,cw,rh,'#FFF4CC'); else if (c.sin) fondo(x,y,cw,rh,'#E3F2FF'); }
    if (!d.sinNum) txt(c.d,x+cw-2.2,y+6.4,16,12,{ a:'right', b:true, c:c.fer&&!BN?'#B3261E':k>4&&!BN?'#5b6475':T });
    if (fest){ torta(els,x+2,y+1.4,8.6,BN);   // papelitos entre la torta y el número
      const P=[[13.5,2.6],[17,5.2],[20.5,2.2],[24,5.6],[15,8]]; P.forEach(([a,b],i)=>els.push({ t:'rect', x:x+a, y:y+b, w:1.3, h:1.3, r:i%2?.65:.2, fill:BN?'#ffffff':N[i], stroke:T, lw:.2 })); }
    /* los textos: primero los nombres; todo se achica parejo hasta que entre */
    const arme=N=>[...(N.length>2 ? [{ t:N.join(' · '), q:'c', libre:true }] : N.map(t=>({ t, q:'c' }))), ...[c.fer].filter(Boolean).map(t=>({ t, q:'f' })), ...(c.sin&&c.sin!=='-'?[{ t:c.sin, q:'v' }]:[]), ...c.otros.map(t=>({ t, q:'o' }))]; let E=arme(c.cumple); if (!E.length) return;
    const ty=y+(fest?11.2:8.4), th=y+rh-1.4-ty, an=cw-6.4, IL=.44, GAP=.9, PAD=1.3;
    const arma=(s,L)=>L.map(e=>{ const b=e.q!=='v', g=e.q==='c'?s*1.15:s; return { ...e, b, s:g, L:wrapText(e.t,g,an*.88) }; }).map(e=>({ ...e, h:e.L.length*e.s*IL+PAD })), alto=R=>R.reduce((n,e)=>n+e.h+GAP,-GAP), ancho=R=>R.some(e=>e.L.some(l=>measure(l,e.s,e.b)>an));
    let s, R; const probar=min=>{ s=11*grande; R=arma(s,E); while ((alto(R)>th||ancho(R)||R.some(e=>e.L.length>3&&!e.libre)) && s>min) R=arma(s-=.25,E); return alto(R)<=th; };
    if (!probar(6) && c.cortos.length){ E=arme(c.cortos); if (!probar(6) && c.cortos.length>2) probar(4); }   // nadie queda afuera: primero nombres cortos, después letra más chica
    for (let q=E.length-1; alto(R)>th && q>0; q--) R=arma(s,[...E.slice(0,q),{ t:`y ${E.length-q} más`, q:'v' }]);
    let yy=ty; R.forEach(e=>{ const col=e.q==='c'?'#FF9EBB':e.q==='o'?'#A5E0A0':null;
      if (col) els.push({ t:'rect', x:x+1.6, y:yy, w:cw-3.2, h:e.h, r:Math.min(1.8,e.h/2), fill:claro(col,.25), stroke:T, lw:BN?.25:.35 });
      e.L.forEach((l,j)=>txt(l,x+cw/2,yy+PAD/2+(j+.5)*e.s*IL+e.s*.125,e.s,an,{ a:'center', b:e.b, c:e.q==='f'&&!BN?'#B3261E':T })); yy+=e.h+GAP; });
  }));
  const raya=(x1,y1_,x2,y2,w)=>els.push({ t:'line', x1, y1:y1_, x2, y2, w, c:T });
  for (let k=1;k<d.n;k++) raya(X+k*cw,y0,X+k*cw,pie,.35); for (let f=0;f<d.filas.length;f++) raya(X,y1+f*rh,X+A,y1+f*rh,f?.35:lw*.8);
  els.push({ t:'rect', x:X, y:y0, w:A, h:pie-y0, stroke:T, lw });
  /* al pie */
  if (d.fuera.length){ const t='También cumplen: '+d.fuera.join(' · '); let s=12, L; do L=wrapText(t,s,(A-16)*.9); while (L.length>(d.notas?1:2)&&(s-=.25)>5); torta(els,X+1,pie+1.2,6.6,BN); L.forEach((l,i)=>txt(l,X+10,pie+(L.length>1?3.6:5.6)+i*s*.42,s,A-12,{ b:true })); }
  if (d.notas){ const yn=pie+(d.fuera.length?14:9); txt('Para recordar:',X,yn,13,40,{ b:true }); raya(X+measure('Para recordar:',13,true)*1.1+3,yn+.8,X+A,yn+.8,.3); if (!d.fuera.length) raya(X,yn+9.5,X+A,yn+9.5,.3); }
  const k=W/AN; els.forEach(e=>els0.push(k===1?e:scaleEl(e,k)));
}
const hoy=new Date(), anio0=Math.max(2027,hoy.getFullYear());
def(ID,{ name:'Calendario del mes', desc:'Un mes por hoja, apaisado, para colgar o escribir. Vacío o con los cumpleaños de la clase, los feriados y tus fechas.',
  portada:true, apaisada:true, noKey:true, limpia:true, sinConsigna:true, cantidad:{ label:'Cantidad', options:[1], def:1 }, groups:[
    { id:'mes', label:'Mes', type:'single', options:[...MES.map((t,i)=>({ v:i+1, t })),{ v:'lectivo', t:'De marzo a diciembre (10 hojas)' },{ v:'todos', t:'Todo el año (12 hojas)' }], def:hoy.getMonth()+1 },
    { id:'anio', label:'Año', type:'single', options:[0,1,2].map(i=>({ v:anio0+i, t:String(anio0+i) })), def:anio0 },
    uni('lleva','Cómo sale',[['info','Con información'],['vacio','Vacío, solo con los números'],['blanco','Sin números, para que los escriban los niños']]),
    { id:'info', label:'Qué información lleva', type:'multi', options:[{ v:'cumples', t:'Cumpleaños' },{ v:'feriados', t:'Feriados' },{ v:'clases', t:'Inicio, fin y vacaciones (2027)' },{ v:'efemerides', t:'Fechas para trabajar en clase' },{ v:'mias', t:'Mis fechas' }], def:['cumples','feriados','clases','mias'], showIf:s=>s.lleva==='info' },
    { id:'aviso', label:'Feriados de ese año', type:'propio', pintar:w=>w.append(nodo('p','help','Todavía no está cargada la lista oficial: salen solo los que nunca cambian de día (1.º de enero, 1.º de mayo, 18 de julio, 25 de agosto y 25 de diciembre). Los demás podés agregarlos en «Mis fechas».')), showIf:s=>s.lleva==='info' && (s.info||[]).includes('feriados') && !FERIADOS[s.anio] },
    { id:'cargaC', label:'Cumpleaños', type:'propio', pintar:panelCumples, showIf:s=>s.lleva==='info' && (s.info||[]).includes('cumples') },
    { ...uni('nombres','Cómo se escriben los nombres',[['solo','Solo el nombre'],['completo','Nombre y apellido']]), showIf:s=>s.lleva==='info' && (s.info||[]).includes('cumples') },
    { id:'cargaF', label:'Mis fechas', type:'propio', pintar:panelFechas, showIf:s=>s.lleva==='info' && (s.info||[]).includes('mias') },
    uni('finde','Días',[['si','De lunes a domingo'],['no','De lunes a viernes']]),
    uni('notas','Renglones «Para recordar» al pie',[['no','No'],['si','Sí']]),
    uni('clase','Nombre de la clase arriba',[['si','Sí, si está cargado'],['no','No']]) ],
  hojas, draw:dibujar });
window.CALENDARIO_MES={ ID, leer, hojas, cumples, FERIADOS, CLASES };
window.addEventListener('storage',e=>{ if (e.key===CLAVE || e.key===CLAVE_ALUMNOS){ leerLista(); leer(); if (state.activity===ID) try{ renderOptions(); regenerate(); }catch(_){} } });
})();
