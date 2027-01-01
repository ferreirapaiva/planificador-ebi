/* «Índice de obras de arte» (Mi aula): las obras se anotan durante el año y a fin de año sale
   una hoja por alumno con las que hizo. Las obras se guardan aparte de las opciones de la hoja
   (hojas-obras, va en la copia de seguridad) y por grupo:
   { id, g:grupo, nombre, fecha:'2026-05-12', si: null (todos) | [alumnos que la hicieron] } */
(function(){
'use strict';
const CLAVE='hojas-obras', ID='indiceArte', POR_HOJA=16;
const { def, uni }=APOYOS.kit, limpio=t=>String(t||'').replace(/\s+/g,' ').trim();
const alDerecho=n=>{ const m=limpio(n).split(',').map(limpio).filter(Boolean); return m.length===2 ? m[1]+' '+m[0] : limpio(n); };
let OBRAS=[], abierta=null, borrar=null;
const grupoAhora=()=> LISTA.id || (LISTA.grupo ? 'n:'+LISTA.grupo : '');
const alumnos=()=>LISTA.nombres.map((n,i)=>({ id:(LISTA.ids||[])[i]||n, nombre:n }));
function guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify(OBRAS)); }catch(e){ flash('No se pudieron guardar las obras en este navegador.','err'); } }
function leer(){
  try{ const v=JSON.parse(localStorage.getItem(CLAVE)||'[]'); OBRAS=(Array.isArray(v)?v:[]).filter(o=>o && o.id && typeof o.nombre==='string'); }catch(e){ OBRAS=[]; }
  // lo que se anotó antes de cargar la lista (o solo con el nombre del grupo) pasa al grupo de ahora
  const g=grupoAhora(), porNombre=new Map(alumnos().map(a=>[a.nombre,a.id])); let cambio=false;
  if (g) OBRAS.forEach(o=>{ if (o.g!==g && (!o.g || o.g==='n:'+LISTA.grupo)){ o.g=g; if (o.si) o.si=o.si.map(x=>porNombre.get(x)||x); cambio=true; } });
  if (cambio) guardar();
}
const mias=()=>{ const g=grupoAhora(); return OBRAS.filter(o=>(o.g||'')===g); };
const laHizo=(o,a)=>!o.si || o.si.includes(a.id);
const MESES='enero febrero marzo abril mayo junio julio agosto setiembre octubre noviembre diciembre'.split(' ');
const partes=f=>{ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(f||''); return m ? { a:+m[1], m:+m[2], d:+m[3] } : null; };
const fechaLarga=f=>{ const p=partes(f); return p ? `${p.d} de ${MESES[p.m-1]}` : ''; };
const hoy=()=>{ const d=new Date(), z=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`; };

/* ---------- Anotar las obras ---------- */
const nodo=(t,c,x)=>{ const e=document.createElement(t); if (c) e.className=c; if (x!==undefined) e.textContent=x; return e; };
function campo(rotulo,tipo,valor,ph){ const l=nodo('label','field',rotulo), i=nodo('input'); i.type=tipo; i.value=valor||''; if (ph) i.placeholder=ph; if (tipo==='text') i.maxLength=90; l.append(i); return [l,i]; }
const boton=(t,f,c)=>{ const b=nodo('button','mini'+(c?' '+c:''),t); b.type='button'; b.onclick=f; return b; };
function panel(wrap){
  const caja=nodo('div','obras'), lista=mias(), todos=alumnos();
  const listo=()=>{ guardar(); renderOptions(); regenerate(); };
  if (!grupoAhora() && OBRAS.some(o=>o.g)) caja.append(nodo('p','help','Tenés obras anotadas en un grupo. Para verlas, elegí ese grupo en el menú del Planificador.'));
  // agregar
  const [l1,nom]=campo('Nombre de la obra','text','','Ej.: El jardín de mi casa'), [l2,fec]=campo('Fecha','date',hoy());
  const agregar=()=>{ const n=limpio(nom.value); if (!n){ flash('Escribí el nombre de la obra.','err'); nom.focus(); return; }
    OBRAS.push({ id:'ob'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), g:grupoAhora(), nombre:n, fecha:fec.value||'', si:todos.length?todos.map(a=>a.id):null });
    abierta=borrar=null; listo(); flash(`«${n}» quedó anotada con el número ${mias().length}.`,'ok'); const q=document.querySelector('.obras input'); if (q) q.focus({ preventScroll:true }); };
  nom.onkeydown=e=>{ if (e.key==='Enter'){ e.preventDefault(); agregar(); } };
  const b=boton('Agregar al índice',agregar,'primary'); b.classList.add('grande'); caja.append(l1,l2,b);
  // lista
  if (!lista.length) caja.append(nodo('p','help','Todavía no hay obras. Anotá la primera: queda guardada y el índice se va completando durante el año.'));
  else {
    caja.append(nodo('p','help',`${lista.length===1?'1 obra anotada':lista.length+' obras anotadas'}${LISTA.grupo?' de '+LISTA.grupo:''}.`));
    const ol=nodo('ol','obras-lista');
    lista.forEach((o,i)=>{
      const li=nodo('li'), t=nodo('div','obra-t'); t.append(nodo('b','',`${i+1}. ${o.nombre}`));
      const cuantos=todos.filter(a=>laHizo(o,a)).length;
      t.append(nodo('small','',[fechaLarga(o.fecha)||'Sin fecha', todos.length ? (cuantos===todos.length?'La hicieron todos':`La hicieron ${cuantos} de ${todos.length}`) : ''].filter(Boolean).join(' · '))); li.append(t);
      const bs=nodo('div','bank-btns'), mover=d=>()=>{ const x=OBRAS.indexOf(o), y=OBRAS.indexOf(lista[i+d]); [OBRAS[x],OBRAS[y]]=[OBRAS[y],OBRAS[x]]; borrar=null; listo(); };
      const ed=boton(abierta===o.id?'Cerrar':'Cambiar o marcar quién la hizo',()=>{ abierta=abierta===o.id?null:o.id; borrar=null; renderOptions(); }); ed.setAttribute('aria-expanded',abierta===o.id); bs.append(ed);
      if (i) bs.append(boton('Subir',mover(-1))); if (i<lista.length-1) bs.append(boton('Bajar',mover(1)));
      bs.append(boton('Hacer sus etiquetas',()=>{ const q=ensurePer('etiquetasArte'); Object.assign(q.sel,{ obra:o.nombre, numero:String(i+1), fecha:fechaLarga(o.fecha) }); selectActivity('etiquetasArte'); flash('Listas las etiquetas de «'+o.nombre+'».','ok'); }));
      bs.append(boton(borrar===o.id?'Tocá de nuevo para borrar':'Borrar',()=>{ if (borrar!==o.id){ borrar=o.id; renderOptions(); return; } OBRAS=OBRAS.filter(x=>x!==o); borrar=abierta=null; listo(); },'danger')); li.append(bs);
      if (abierta===o.id){
        const e=nodo('div','obra-ed'), [a,an]=campo('Nombre de la obra','text',o.nombre), [c,cf]=campo('Fecha','date',o.fecha);
        an.onchange=()=>{ const n=limpio(an.value); if (n) o.nombre=n; listo(); }; cf.onchange=()=>{ o.fecha=cf.value||''; listo(); }; e.append(a,c);
        if (todos.length){
          e.append(nodo('p','help','Sacá la marca a quien no la hizo:')); const ops=nodo('div','opts');
          todos.forEach(al=>{ const l=nodo('label','opt'), ch=nodo('input'); ch.type='checkbox'; ch.checked=laHizo(o,al);
            ch.onchange=()=>{ if (!o.si) o.si=todos.map(x=>x.id); o.si=ch.checked ? [...o.si,al.id] : o.si.filter(x=>x!==al.id); listo(); }; l.append(ch,nodo('span','',al.nombre)); ops.append(l); });
          const tn=nodo('div','bank-btns'); tn.append(boton('Marcar a todos',()=>{ o.si=todos.map(x=>x.id); listo(); }),boton('Sacar a todos',()=>{ o.si=[]; listo(); })); e.append(ops,tn);
        } else e.append(nodo('p','help','Con la lista de alumnos cargada en «Mis grupos» podés marcar quién hizo cada obra.'));
        li.append(e);
      }
      ol.append(li);
    });
    caja.append(ol);
    const f=lista.map(o=>o.fecha), enOrden=f.every((x,i)=>!i||!x||!f[i-1]||f[i-1]<=x);
    if (!enOrden) caja.append(boton('Ordenar por fecha',()=>{ const ord=[...lista].sort((a,b)=>(a.fecha||'9999').localeCompare(b.fecha||'9999')); let k=0; OBRAS=OBRAS.map(o=>lista.includes(o)?ord[k++]:o); listo(); }));
  }
  wrap.append(caja);
}

/* ---------- La hoja ---------- */
function hojas(sel){
  const obras=mias().map((o,i)=>({ o, n:i+1 })), todos=alumnos(), elegidos=OPT.apoyoAlumno?[OPT.apoyoAlumno]:(OPT.para||[]);
  const para= sel.quien==='blanco' || !(todos.length||elegidos.length) ? [null] : elegidos.length ? elegidos.map(n=>todos.find(a=>a.nombre===n)||{ id:n, nombre:n }) : todos;
  const anios=obras.map(x=>partes(x.o.fecha)).filter(Boolean).map(p=>p.a), anio=anios.length?Math.max(...anios):new Date().getFullYear();
  return para.flatMap(a=>{
    let filas=obras.map(({o,n})=>({ n, t:o.nombre, f:fechaLarga(o.fecha), ok:!a||laHizo(o,a) })); const hechas=filas.filter(x=>x.ok).length;
    if (sel.faltan!=='si') filas=filas.filter(x=>x.ok);
    if (sel.vacios==='si' || !obras.length){ let k=obras.length; do filas.push({ n:++k, vacia:true }); while (filas.length%POR_HOJA); }
    const tot=Math.max(1,Math.ceil(filas.length/POR_HOJA));
    return Array.from({length:tot},(_,p)=>({ nombre:a?alDerecho(a.nombre):'', clase:limpio(LISTA.grupo)||limpio(OPT.esc.grupo), anio, titulo:limpio(sel.titulo).slice(0,40)||'Mis obras de arte',
      filas:filas.slice(p*POR_HOJA,(p+1)*POR_HOJA), hechas, cierre:p===tot-1 && sel.vacios!=='si' && obras.length>0, p:p+1, tot }));
  });
}
function dibujar(els0,d){
  const els=[], BN=DISENO.BN(), N=DISENO.NUMS, T=DISENO.TINTA, B='baloo', lw=BN?.45:.8, col=i=>BN?'#ffffff':N[i%6];
  const rect=(x,y,w,h,r,fill,o={})=>els.push({ t:'rect', x, y, w, h, r, fill, stroke:T, lw, ...o });
  const txt=(s,x,y,sz,max,o={})=>els.push({ t:'text', str:String(s), x, y, s:DISENO.cabe(String(s),sz,max,o.b,o.f), ...o });
  const raya=(x1,x2,y)=>els.push({ t:'line', x1, y1:y, x2, y2:y, w:.3, c:'#555' });
  // marco de cuadro
  rect(8,8,194,272,5,BN?'#ffffff':'#FFD84D'); rect(13.5,13.5,183,261,3,'#ffffff');
  [[8,8],[191,8],[8,269],[191,269]].forEach(([x,y],i)=>rect(x,y,11,11,2.5,col(i+1)));
  // cuadritos colgados y título
  const cuadro=(x,dib,i)=>{ els.push({t:'line',x1:x+5,y1:28,x2:x+12,y2:21,w:lw*.7,c:T},{t:'line',x1:x+19,y1:28,x2:x+12,y2:21,w:lw*.7,c:T}); rect(x,28,24,24,1.5,col(i)); rect(x+3,31,18,18,1,'#ffffff'); els.push({ t:'img', dib, x:x+4.5, y:32.5, w:15, h:15 }); };
  cuadro(22,'flor',2); cuadro(164,'mariposa',1);
  txt(d.titulo,105,39,34,110,{ a:'center', b:true, f:B, c:T });
  txt('Año '+d.anio+(d.tot>1?` · Hoja ${d.p} de ${d.tot}`:''),105,49,13,100,{ a:'center', c:'#444' });
  // nombre y clase
  rect(22,58,166,14,4,BN?'#ffffff':'#EAF4FF'); const c=d.clase&&d.clase.slice(0,24), wc=c?48:0;
  txt('Nombre:',27,66.8,12,30,{ b:true }); const nx=27+measure('Nombre:',12,true)+3;
  if (d.nombre) txt(d.nombre,nx,67,16,184-nx-wc,{ b:true, f:B }); else raya(nx,184-wc-(c?3:0),68);
  if (c) txt(c,184,66.8,12,wc-4,{ a:'right', b:true });
  // tabla
  const y0=85, fin=d.cierre?254:268, n=d.filas.length, h=Math.min(13.5,(fin-y0)/Math.max(n,1));
  txt('N.º',29,81,10.5,14,{ a:'center', b:true }); txt('Obra',40,81,10.5,90,{ b:true }); txt('Fecha',184,81,10.5,40,{ a:'right', b:true });
  els.push({ t:'line', x1:22, y1:83, x2:188, y2:83, w:lw, c:T });
  d.filas.forEach((f,i)=>{
    const y=y0+i*h, cy=y+h/2, r=Math.min(4.2,h*.4); if (i) els.push({ t:'line', x1:22, y1:y, x2:188, y2:y, w:.2, c:'#bbb' });
    rect(29-r,cy-r,2*r,2*r,r,f.ok===false?'#ffffff':col(f.n-1),{ lw:lw*.75 }); txt(f.n,29,cy+1.5,11.5,2*r-1.6,{ a:'center', b:true });
    if (f.vacia){ raya(40,140,cy+2.4); raya(148,184,cy+2.4); return; }
    let s=13, ls; do ls=wrapText(f.t,s,98); while (ls.length>2 && (s-=.5)>7.5); ls=ls.slice(0,2); if (ls.length>1) s=Math.min(s,11);
    ls.forEach((l,j)=>txt(l,40,ls.length>1?cy-.9+j*4.5:cy+1.6,s,100,{ b:f.ok!==false, c:f.ok===false?'#777':T }));
    if (f.ok===false) txt('pendiente',184,cy+1.5,11,38,{ a:'right', c:'#777' }); else if (f.f) txt(f.f,184,cy+1.5,11.5,40,{ a:'right' }); else raya(148,184,cy+2.4);
  });
  if (d.cierre){ rect(40,257,130,12,4,col(3)); txt(d.hechas===1?'Este año hice 1 obra de arte.':`Este año hice ${d.hechas} obras de arte.`,105,265,15,122,{ a:'center', b:true, f:B }); }
  const k=W/PAGE_W; els.forEach(e=>els0.push(k===1?e:scaleEl(e,k)));
}
def(ID,{ name:'Índice de obras de arte', desc:'Anotás cada obra durante el año y el índice se completa solo. A fin de año imprimís una hoja por alumno con las que hizo.',
  portada:true, noKey:true, limpia:true, sinConsigna:true, cantidad:{ label:'Cantidad', options:[1], def:1 }, groups:[
    { id:'obras', label:'Obras del año', type:'propio', pintar:panel },
    { id:'grupo', label:'Alumnos', type:'grupo' },
    uni('quien','Hojas',[['todos','Una por alumno, con su nombre'],['blanco','Una sola, sin nombre']]),
    uni('faltan','Las obras que un alumno no hizo',[['no','No aparecen en su hoja'],['si','Aparecen como pendientes']]),
    uni('vacios','Renglones para seguir a mano',[['no','No'],['si','Sí, hasta llenar la hoja']]),
    { id:'titulo', label:'Título', type:'texto', rows:1, def:'', placeholder:'Mis obras de arte' } ],
  hojas, draw:dibujar });
window.INDICE_ARTE={ ID, leer, obras:mias, hojas };
window.addEventListener('storage',e=>{ if (e.key===CLAVE || e.key===CLAVE_ALUMNOS){ leerLista(); leer(); if (state.activity===ID) try{ renderOptions(); regenerate(); }catch(_){} } });
})();
