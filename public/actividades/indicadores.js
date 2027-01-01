/* «Rúbricas con indicadores» (Evaluar): el banco de indicadores-datos.js, listo para imprimir.
   Rúbrica con los cuatro niveles, registro del grupo, resumen del grupo o qué proponer para observar cada uno. */
(function(){
'use strict';
const ID='rubricaBanco', B=window.INDICADORES, NIV=B.niveles, LET=['AM','I','P','L'];
const { def, uni }=APOYOS.kit, limpio=t=>String(t||'').replace(/\s+/g,' ').trim(), EJES=['Números naturales','Fracciones y decimales','Cálculo','Oralidad','Lectura','Escritura'];
const de=(tramo,esp)=>B.lista.filter(x=>x.tramo===tramo && x.espacio===esp);
const clave=s=>'i_'+s.tramo+(s.esp==='Lengua'?'L':'M');
const grupoDe=(tramo,esp)=>({ id:'i_'+tramo+(esp==='Lengua'?'L':'M'), label:'Indicadores', type:'multi', libre:true, def:[], options:de(tramo,esp).map(x=>({ v:x.id, t:`${x.eje}: ${x.nombre[0].toLowerCase()+x.nombre.slice(1)}` })),
  help:'Si no marcás ninguno, salen todos.', showIf:s=>s.tramo===tramo && s.esp===esp });
const elegidos=s=>{ const t=de(s.tramo,s.esp), m=s[clave(s)]||[]; return m.length ? t.filter(x=>m.includes(x.id)) : t; };
const alDerecho=n=>{ const m=limpio(n).split(',').map(limpio).filter(Boolean); return m.length===2 ? m[1]+' '+m[0] : limpio(n); };
const partir=(l,n)=>{ const k=Math.ceil(l.length/n), q=Math.ceil(l.length/k); return Array.from({length:k},(_,i)=>l.slice(i*q,(i+1)*q)); };

/* Achica el texto hasta que entre en su lugar. wrapText mide sin negrita: por eso el margen */
function entra(t,w,h,s,b){
  const lh=.43, k=b?.9:1; let L=wrapText(t,s,w*k);
  while (s>4 && (L.length*s*lh>h || L.some(l=>measure(l,s,b)>w))){ s-=.25; L=wrapText(t,s,w*k); }
  return { L, s, h:L.length*s*lh };
}
function escribir(els,t,x,y,w,h,s,o={}){
  const e=entra(t,w,h,s,o.b), y0= o.arriba ? y : y+(h-e.h)/2;
  e.L.forEach((l,j)=>els.push({ t:'text', str:l, x:o.a==='center'?x+w/2:x, y:y0+(j+.76)*e.s*.43, s:e.s, ...(o.a?{a:o.a}:{}), ...(o.b?{b:true}:{}), c:o.c||DISENO.TINTA }));
}
function hojas(sel){
  const s={ ...sel }, ind=elegidos(s), base={ modo:s.modo, tramo:s.tramo==='5y6'?'5.º y 6.º':'1.º a 4.º', esp:s.esp, clase:limpio(LISTA.grupo)||limpio(OPT.esc.grupo), titulo:limpio(s.titulo).slice(0,60) };
  const num=l=>{ let p=0; return l.map((q,i)=>{ const r={ ...base, ind:q, desde:p, p:i+1, tot:l.length }; p+=q.length; return r; }); };
  if (s.modo==='registro'){
    const cols=partir(ind,6), noms=s.conLista==='si' ? LISTA.nombres.map(alDerecho) : [], filas=noms.length ? partir(noms,32) : [Array(28).fill('')];
    return num(cols).flatMap(h=>filas.map((f,i)=>({ ...h, noms:f, n0:filas.slice(0,i).reduce((t,q)=>t+q.length,0) })));
  }
  if (s.modo==='resumen') return num(partir(ind,11));
  if (s.modo==='ideas') return num(partir(ind,11));
  const q=OPT.apoyoAlumno?[OPT.apoyoAlumno]:(OPT.para||[]), para= s.quien==='todos' ? (q.length?q:LISTA.nombres).map(alDerecho) : [];
  return (para.length?para:['']).flatMap(nombre=>num(partir(ind,6)).map(h=>({ ...h, nombre })));
}
const TIT={ rubrica:'Rúbrica', registro:'Registro del grupo', resumen:'Resumen del grupo' };
function dibujar(els0,d){
  const els=[], BN=DISENO.BN(), T=DISENO.TINTA, N=DISENO.NUMS, pal=DISENO.pal();
  const COL=BN?Array(4).fill('#ffffff'):[N[2],N[0],N[1],N[3]], suave=c=>BN?'#ffffff':DISENO.mezcla(c,'#ffffff',.72);
  const rect=(x,y,w,h,fill,r=0,lw=.35)=>els.push({ t:'rect', x, y, w, h, r, fill, stroke:T, lw });
  const raya=(x1,x2,y)=>els.push({ t:'line', x1, y1:y, x2, y2:y, w:.3, c:'#555' });
  const X=12, WT=186;
  // título
  rect(X,11,WT,16,BN?'#ffffff':pal[0],4,.7);
  const tt=d.titulo||(d.modo==='ideas'?`Propuestas para evaluar ${d.esp}`:`${TIT[d.modo]} de ${d.esp}`); els.push({ t:'text', str:tt, x:105, y:21.6, s:DISENO.cabe(tt,24,WT-14,true,'baloo'), a:'center', b:true, f:'baloo', c:BN?'#111111':'#ffffff', fijo:true });
  escribir(els,`${d.esp} · ${d.tramo}${d.tot>1?` · Hoja ${d.p} de ${d.tot}`:''}`,X,29,WT,6,11,{ a:'center', c:'#444' });
  // datos
  const dato=(r,x,x2,v)=>{ const s=11; els.push({ t:'text', str:r, x, y:42, s, b:true, c:T }); const a=x+measure(r,s,true)+2; if (v) els.push({ t:'text', str:v, x:a, y:42, s:DISENO.cabe(v,12,x2-a), c:T }); else raya(a,x2,42.8); };
  if (d.modo==='rubrica'){ dato('Nombre:',X,112,d.nombre); dato('Clase:',116,156,d.clase); dato('Fecha:',160,198); }
  else if (d.modo!=='ideas'){ dato('Clase:',X,80,d.clase); dato('Fecha:',86,140); if (d.modo==='resumen') dato('Alumnos evaluados:',144,198); }
  const y0=d.modo==='ideas'?40:48, fin=278;
  if (d.modo==='rubrica'){
    const c0=36, c1=24, cw=(WT-c0-c1)/3, xs=[X+c0,X+c0+c1,X+c0+c1+cw,X+c0+c1+2*cw], ws=[c1,cw,cw,cw], hh=10;
    rect(X,y0,c0,hh,suave(pal[1])); escribir(els,'Indicador',X+1,y0,c0-2,hh,12,{ b:true, a:'center' });
    NIV.forEach((n,i)=>{ rect(xs[i],y0,ws[i],hh,COL[i]); escribir(els,n,xs[i]+1,y0+.5,ws[i]-2,hh-1,12,{ b:true, a:'center' }); });
    const rh=Math.min(38,(fin-y0-hh)/d.ind.length);
    d.ind.forEach((q,r)=>{ const y=y0+hh+r*rh;
      rect(X,y,c0,rh,suave(pal[1])); escribir(els,q.eje,X+2,y+1.5,c0-4,4.5,8.5,{ arriba:true, c:'#555' }); escribir(els,`${d.desde+r+1}. ${q.nombre}`,X+2,y+7,c0-4,rh-9,11,{ arriba:true, b:true });
      [B.minimo,...q.niveles].forEach((t,i)=>{ rect(xs[i],y,ws[i],rh,'#ffffff'); rect(xs[i]+ws[i]-6.5,y+1.5,5,5,suave(COL[i]),1); escribir(els,t,xs[i]+2,y+8,ws[i]-4,rh-9.5,i?10.5:9.5,{ arriba:true }); }); });
  } else if (d.modo==='registro'){
    const c0=54, k=d.ind.length, cw=(WT-c0)/k, hh=30, n=d.noms.length, rh=Math.min(7.5,(fin-15-y0-hh)/n);
    rect(X,y0,c0,hh,suave(pal[1])); escribir(els,'Alumno',X+2,y0,c0-4,hh,12,{ b:true, a:'center' });
    d.ind.forEach((q,i)=>{ const x=X+c0+i*cw; rect(x,y0,cw,hh,suave(N[(d.desde+i)%6])); escribir(els,q.eje,x+1,y0+1,cw-2,6.5,8,{ a:'center', c:'#444' }); escribir(els,`${d.desde+i+1}. ${q.nombre}`,x+1.2,y0+8,cw-2.4,hh-9,10,{ b:true, a:'center' }); });
    d.noms.forEach((nm,r)=>{ const y=y0+hh+r*rh; rect(X,y,c0,rh,r%2?suave(pal[1]):'#ffffff'); const t=`${d.n0+r+1}. ${nm}`; els.push({ t:'text', str:t, x:X+2, y:y+rh*.69, s:DISENO.cabe(t,Math.min(10.5,rh*1.7),c0-4), c:T }); for (let i=0;i<k;i++) rect(X+c0+i*cw,y,cw,rh,r%2?suave(pal[1]):'#ffffff'); });
    const yl=y0+hh+n*rh+4; NIV.forEach((t,i)=>{ const x=X+i*46.5; rect(x,yl,10,7,COL[i],1.5); escribir(els,LET[i],x+.5,yl,9,7,11,{ b:true, a:'center' }); escribir(els,t,x+12,yl,33,7,11); });
  } else if (d.modo==='resumen'){
    const c0=74, cw=(WT-c0)/5, hh=12, rh=Math.min(17,(fin-32-y0-hh)/d.ind.length);
    rect(X,y0,c0,hh,suave(pal[1])); escribir(els,'Cuántos alumnos hay en cada nivel',X+2,y0,c0-4,hh,11,{ b:true, a:'center' });
    [...NIV,'Sin evaluar'].forEach((t,i)=>{ rect(X+c0+i*cw,y0,cw,hh,COL[i]||'#ffffff'); escribir(els,t,X+c0+i*cw+1,y0+.5,cw-2,hh-1,11,{ b:true, a:'center' }); });
    d.ind.forEach((q,r)=>{ const y=y0+hh+r*rh; rect(X,y,c0,rh,suave(pal[1])); escribir(els,q.eje,X+2,y+1,c0-4,4,8.5,{ c:'#555' }); escribir(els,`${d.desde+r+1}. ${q.nombre}`,X+2,y+5,c0-4,rh-6,11,{ b:true }); for (let i=0;i<5;i++) rect(X+c0+i*cw,y,cw,rh,'#ffffff'); });
    const yn=y0+hh+d.ind.length*rh+7; els.push({ t:'text', str:'Qué vamos a reforzar:', x:X, y:yn+1, s:11, b:true, c:T }); raya(X+measure('Qué vamos a reforzar:',11,true)+2,X+WT,yn+1.8); raya(X,X+WT,yn+10); raya(X,X+WT,yn+18);
  } else {
    const c0=66, hh=10, rh=Math.min(20,(fin-y0-hh)/d.ind.length);
    rect(X,y0,c0,hh,COL[3]); escribir(els,'Indicador',X+2,y0,c0-4,hh,12,{ b:true, a:'center' }); rect(X+c0,y0,WT-c0,hh,COL[1]); escribir(els,'Una propuesta para observarlo',X+c0+2,y0,WT-c0-4,hh,12,{ b:true, a:'center' });
    d.ind.forEach((q,r)=>{ const y=y0+hh+r*rh; rect(X,y,c0,rh,suave(pal[1])); escribir(els,q.eje,X+2,y+1.5,c0-4,4,8.5,{ c:'#555' }); escribir(els,`${d.desde+r+1}. ${q.nombre}`,X+2,y+6,c0-4,rh-7,11,{ b:true }); rect(X+c0,y,WT-c0,rh,'#ffffff'); escribir(els,q.tarea,X+c0+3,y+1,WT-c0-6,rh-2,11.5); });
  }
  const k=W/PAGE_W; els.forEach(e=>els0.push(k===1?e:scaleEl(e,k)));
}
def(ID,{ name:'Rúbricas con indicadores', desc:'Cuarenta indicadores de Matemática y Lengua, de 1.º a 6.º, con cuatro niveles ya escritos: rúbrica, registro del grupo, resumen y propuestas para evaluar.',
  portada:true, noKey:true, limpia:true, sinConsigna:true, cantidad:{ label:'Cantidad', options:[1], def:1 }, groups:[
    uni('modo','Qué se imprime',[['rubrica','Rúbrica con los cuatro niveles'],['registro','Registro del grupo: alumnos e indicadores'],['resumen','Resumen del grupo: cuántos hay en cada nivel'],['ideas','Una propuesta para evaluar cada indicador']]),
    uni('tramo','Grado',[['1a4','1.º a 4.º'],['5y6','5.º y 6.º']]),
    uni('esp','Espacio',[['Matemática','Matemática'],['Lengua','Lengua']]),
    grupoDe('1a4','Matemática'), grupoDe('1a4','Lengua'), grupoDe('5y6','Matemática'), grupoDe('5y6','Lengua'),
    { ...uni('quien','Hojas',[['una','Una sola, sin nombre'],['todos','Una por alumno, con su nombre']]), showIf:s=>s.modo==='rubrica' && LISTA.nombres.length>0 },
    { ...uni('conLista','Nombres',[['si','Con los nombres de mi lista'],['no','Renglones en blanco']]), showIf:s=>s.modo==='registro' && LISTA.nombres.length>0 },
    { id:'titulo', label:'Título (opcional)', type:'texto', rows:1, def:'', placeholder:'Ej.: Evaluación de mitad de año' } ],
  hojas, draw:dibujar });
window.BANCO_INDICADORES={ ID, hojas };
})();
