/* Material: la pantalla para elegir una hoja.
   Dos maneras de llegar: tres preguntas (qué, para quién, cómo se usa) o todas las hojas por materia.
   Usa CATALOG, DESC, LISTA y paraGrado (index.html) y APOYOS.TRABAJAR (apoyos.js). */
(()=>{
const CLAVE='hojas-material';
const NOMBRE_AREA={ mate:'Matemática', lengua:'Lengua', ciencias:'Ciencias', emociones:'Emociones', juegos:'Juegos y repaso', escape:'Salas de Escape', evaluar:'Evaluar', aula:'Mi aula' };
const RECORTAR=new Set('apClasificar cuerposArmar bingo tarjetas juegos etiquetasArte carteles tickets emMedallas emPulseras emMensajes emGracias emRueda emDado emMemoria emRonda emRincon emLlegamos colMascara colSenal reFormas reTangram reMosaico reEncajar reTiras reMitad inNombre inDia inVocales inAnimales inTiempo inBingo inTarjetas inCarrera inTicket inVinimos'.split(' '));
const JUGAR=new Set('apSudoku apAdivinanzas apLaberinto apMemoria apJuegos apPuntos sopaL sopaN crucigrama ahorcado ordenar pintarNum logica bingo tarjetas juegos emJuego emRueda emDado emMemoria emRonda colDado colSecreto reFormas reTangram reMosaico reEncajar reTiras inBusco inBingo inTarjetas inCarrera'.split(' '));
const USOS=[['x','Cualquiera'],['escribir','Para escribir'],['recortar','Para recortar'],['jugar','Para jugar'],['colorear','Para colorear']];
const PARA=[['grupo','Todo el grupo'],['equipo','Un equipo'],['uno','Un alumno']];
const M={ modo:'preg', q:'mate', uso:'x', para:'grupo', nombres:[], mas:window.innerWidth>900 };
try{ const g=JSON.parse(localStorage.getItem(CLAVE)||'null')||{}; if (g.modo==='todas') M.modo='todas'; if (typeof g.q==='string') M.q=g.q==='h-emociones'?'emociones':g.q; if (USOS.some(u=>u[0]===g.uso)) M.uso=g.uso; }catch(e){}
/* Para quién es la hoja no se guarda: la próxima vez se empieza otra vez con todo el grupo. */
const guardar=()=>{ try{ localStorage.setItem(CLAVE, JSON.stringify({ modo:M.modo, q:M.q, uso:M.uso })); }catch(e){} };
const habilidades=()=>APOYOS.TRABAJAR.filter(x=>x[0]!=='recortar').map(([k,t])=>['h-'+k, k==='matematica'?'Matemática con dibujos':t]);
const usosDe=it=>{ const u=[]; if (RECORTAR.has(it.id) || it.tema==='Para recortar y plastificar' || it.tema==='Stickers') u.push('recortar'); if (JUGAR.has(it.id) || it.id in APOYOS.escape.historias) u.push('jugar'); if (it.tema==='Colorear' || it.tema==='Carátulas') u.push('colorear'); if (!u.length || it.id==='apClasificar' || it.id==='tickets') u.push('escribir'); return u; };

function boton(clase, texto, puesto, alTocar){
  const b=document.createElement('button'); b.type='button'; b.className=clase+(puesto?' sel':''); b.setAttribute('aria-pressed', !!puesto); b.textContent=texto; b.onclick=alTocar; return b;
}
function chips(box, lista, puesto, alElegir){
  lista.forEach(([k,t])=>{ const b=boton('item', t, k===puesto, ()=>{ alElegir(k); const n=document.querySelector(`#preguntas [data-k="${k}"]`); if (n) n.focus({ preventScroll:true }); }); b.dataset.k=k; box.appendChild(b); });
}
/* La hoja en miniatura, con su nombre */
function ficha(it, area){
  const b=document.createElement('button'); b.type='button'; b.className='hoja'; b.dataset.id=it.id; b.dataset.a=area; b.title=DESC[it.id]||'';
  const cu=usosDe(it), uso=cu.includes('colorear')?'Para colorear':cu.includes('recortar')?'Para recortar':cu.includes('jugar')?'Para jugar':OPT.grado<0?'Con lápiz':'Para escribir';
  b.innerHTML=`<span class="mini-hoja"><img src="miniaturas/${it.id}.webp" alt="" loading="lazy" decoding="async" width="360" height="380"></span><span class="hoja-t"><b></b><small></small></span>`;
  b.querySelector('b').textContent=it.name; b.querySelector('small').textContent=OPT.grado<0 ? uso+' · '+clasificacion(it.id).replace('Desde','desde').replace(/^Inicial 5/,'solo Inicial 5') : uso;
  b.onclick=()=>abrirHoja(it.id); return b;
}
const conArea=()=>CATALOG.flatMap(a=>a.items.map(it=>({ it, area:a.id })));
/* Las hojas que responden a lo elegido, agrupadas por tema cuando es una materia entera */
function grupos(){
  if (M.modo==='todas'){ const a=CATALOG.find(x=>x.id===state.area); return porTema(a.items.map(it=>({ it, area:a.id }))); }
  const uso=x=>M.uso==='x' || usosDe(x.it).includes(M.uso);
  if (M.q==='todo') return CATALOG.map(a=>({ t:a.name, l:a.items.map(it=>({ it, area:a.id })).filter(x=>paraGrado(x.it.id) && uso(x)) })).filter(g=>g.l.length);
  if (M.q.startsWith('h-')){
    const f=APOYOS.TRABAJAR.find(x=>'h-'+x[0]===M.q), todas=new Map(conArea().map(x=>[x.it.id,x]));
    const l=(f?f[2]:'').split(' ').map(id=>todas.get(id)).filter(x=>x && paraGrado(x.it.id) && uso(x));
    return l.length?[{ t:'', l }]:[];
  }
  return porTema(CATALOG.find(a=>a.id===M.q).items.map(it=>({ it, area:M.q })).filter(uso));
}
function porTema(l){
  const v=l.filter(x=>paraGrado(x.it.id));
  return [...new Set(v.map(x=>x.it.tema))].map(t=>({ t, l:v.filter(x=>x.it.tema===t) }));
}
const nombreQ=()=> M.q==='todo' ? 'Todas' : (NOMBRE_AREA[M.q] || (habilidades().find(h=>h[0]===M.q)||[])[1] || '');

function preguntas(){
  const box=$('preguntas'); box.innerHTML='';
  const bloque=(n,t)=>{ const d=document.createElement('div'); d.className='pregunta'; d.innerHTML=`<h3 id="pq${n}">${n}. ${t}</h3>`; box.appendChild(d); return d; };
  const fila=(d,n)=>{ const f=document.createElement('div'); f.className='items'; f.setAttribute('role','group'); f.setAttribute('aria-labelledby','pq'+n); d.appendChild(f); return f; };
  const elegir=k=>{ M.q=k; if (NOMBRE_AREA[k]) state.area=k; if (M.uso==='colorear' && !['todo','juegos','aula'].includes(k)) M.uso='x'; guardar(); pintar(); };

  const a=bloque(1,'¿Qué querés trabajar?');
  chips(fila(a,1), [['todo','Todo'],...Object.entries(NOMBRE_AREA).filter(([k])=>CATALOG.find(a=>a.id===k).items.some(i=>paraGrado(i.id)))], M.q, elegir);
  const det=document.createElement('details'); det.className='habil'; det.open=M.mas || M.q.startsWith('h-');
  det.innerHTML='<summary>Atención, memoria y otras habilidades</summary>'; det.ontoggle=()=>{ M.mas=det.open; };
  chips(fila(det,1), habilidades(), M.q, elegir); a.appendChild(det);

  const p=bloque(2,'¿Para quién?');
  if (OPT.apoyoAlumno){ const h=document.createElement('p'); h.className='help'; h.textContent=`Estás preparando hojas para ${OPT.apoyoAlumno}.`; p.appendChild(h); }
  else {
    chips(fila(p,2), PARA, M.para, k=>{ M.para=k; if (k==='grupo') M.nombres=[]; if (k==='uno') M.nombres=M.nombres.slice(0,1); aplicarPara(); pintar(); });
    const h=document.createElement('p'); h.className='help'; h.setAttribute('role','status');
    if (M.para!=='grupo' && LISTA.nombres.length){
      const f=fila(p,2); f.classList.add('nombres');
      LISTA.nombres.forEach((nom,i)=>{ const b=boton('item', nom, M.nombres.includes(nom), ()=>{
        const esta=M.nombres.includes(nom);
        M.nombres = M.para==='uno' ? (esta?[]:[nom]) : LISTA.nombres.filter(n=>n===nom ? !esta : M.nombres.includes(n));
        aplicarPara(); pintar(); const n=document.querySelector(`#preguntas [data-n="${i}"]`); if (n) n.focus({ preventScroll:true }); });
        b.dataset.n=i; f.appendChild(b); });
    }
    const n=M.nombres.length;
    h.textContent = M.para==='grupo' ? 'Una hoja para fotocopiar. Al prepararla también podés pedir una con el nombre de cada alumno.'
      : !LISTA.nombres.length ? 'Para elegir por nombre, cargá la lista en «Mis grupos y alumnos» (arriba a la derecha).'
      : !n ? (M.para==='uno' ? 'Tocá su nombre.' : 'Tocá los nombres del equipo.')
      : n===1 ? `La hoja sale con el nombre de ${M.nombres[0]}. Al prepararla podés agrandar la letra o poner menos ejercicios.` : `Salen ${n} hojas, cada una con su nombre.`;
    p.appendChild(h);
  }
  const u=bloque(3,'¿Cómo se usa?'); chips(fila(u,3), USOS, M.uso, k=>{ M.uso=k; if (k==='colorear' && !['todo','aula'].includes(M.q)) M.q='juegos'; guardar(); pintar(); });
}
function aplicarPara(){
  OPT.para=M.para==='grupo' ? [] : M.nombres.slice();
  syncAlumnosUI(); banner(); if (state.data){ if (state.data.portada) regenerate(); else renderPreview(); }
}
/* En la hoja: para quién sale, y cómo cambiarlo */
function banner(){
  const b=$('paraQuien'), l=OPT.para||[]; if (!b) return; b.hidden=!l.length || !!OPT.apoyoAlumno; if (b.hidden) return;
  b.innerHTML='<span></span><button type="button" class="mini">Para todo el grupo</button>';
  b.firstChild.textContent = l.length===1 ? `Para ${l[0]}` : `Para ${l.length} alumnos: ${l.slice(0,-1).join(', ')} y ${l[l.length-1]}`;
  b.lastChild.onclick=()=>{ M.para='grupo'; M.nombres=[]; aplicarPara(); pintar(); };
}
function areas(){
  const box=$('areas'); box.innerHTML='';
  CATALOG.forEach(a=>{
    const n=a.items.filter(i=>paraGrado(i.id)).length; if (!n) return;   // materia sin hojas para este grado
    const b=document.createElement('button'); b.type='button';
    b.className='area'+(a.id===state.area?' sel':''); b.dataset.a=a.id; b.setAttribute('aria-pressed', a.id===state.area);
    b.innerHTML=`<b>${a.name}</b><small>${n} ${n===1?'hoja':'hojas'}</small>`;
    b.onclick=()=>{ state.area=a.id; pintar(); $('areas').querySelector('.sel').focus({ preventScroll:true }); };
    box.appendChild(b);
  });
}
function resultados(){
  const box=$('items'), g=grupos(), n=new Set(g.flatMap(x=>x.l.map(y=>y.it.id))).size; box.innerHTML='';
  const nom= M.modo==='todas' ? CATALOG.find(a=>a.id===state.area).name : nombreQ();
  $('resT').textContent = n ? (M.q==='todo' && M.modo==='preg' ? `${n} ${n===1?'hoja':'hojas'}` : `${nom}: ${n} ${n===1?'hoja':'hojas'}`) : 'No hay hojas así';
  $('resD').textContent = n ? '' : `Probá con «Cualquiera» en la tercera pregunta${OPT.grado?' o con «Todos» en el grado':''}.`;
  g.forEach(x=>{ const s=document.createElement('section'); s.className='tema';
    if (x.t){ const h=document.createElement('h3'); h.textContent=x.t; s.appendChild(h); }
    const d=document.createElement('div'); x.l.forEach(y=>d.appendChild(ficha(y.it,y.area))); s.appendChild(d); box.appendChild(s); });
  const v=$('verRes'); v.textContent=n===1?'Ver la hoja':`Ver las ${n} hojas`; v.hidden=!n;
}
function pintar(){
  document.body.dataset.area=state.area;
  if (M.q!=='todo' && !NOMBRE_AREA[M.q] && !habilidades().some(h=>h[0]===M.q)) M.q='mate';
  if (NOMBRE_AREA[M.q] && !CATALOG.find(a=>a.id===M.q).items.some(i=>paraGrado(i.id))) M.q='todo';   // Salas de Escape no tiene hojas para Inicial
  const preg=M.modo==='preg', total=CATALOG.reduce((n,a)=>n+a.items.length,0);
  $('eleT').textContent=preg?'Armá material en tres preguntas':'Todas las hojas';
  $('eleModo').textContent=preg?`Ver las ${total} hojas por materia`:'Volver a las tres preguntas';
  $('elegirCuerpo').classList.toggle('con-preguntas',preg);
  $('preguntas').hidden=!preg; $('verRes').hidden=!preg; $('areas').hidden=preg;
  if (preg) preguntas(); else areas();
  resultados(); if (!preg) $('verRes').hidden=true;
  ubicarBanco();
}
window.MATERIAL={
  pintar,
  area:()=> M.modo==='preg' ? M.q : state.area,
  ficha:id=>{ const x=conArea().find(y=>y.it.id===id); return ficha(x.it,x.area); },
  iniciar(){
    $('eleModo').onclick=()=>{ M.modo=M.modo==='preg'?'todas':'preg'; guardar(); pintar(); };
    $('verRes').onclick=()=>$('resT').scrollIntoView({ block:'start', behavior:'smooth' });
    window.addEventListener('storage', e=>{ if (!e.key || e.key==='planificador-ebi:alumnos'){ M.para='grupo'; M.nombres=[]; aplicarPara(); pintar(); } });
    pintar();
  },
};
})();
