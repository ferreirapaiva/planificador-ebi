/* =========================================================
   Diseño «Historieta» de las hojas: franja con el título, tarjetas por ejercicio, números de color,
   un color por materia y versión en blanco y negro que ahorra tinta.
   Las medidas están en milímetros, como en el resto de las hojas.
   ========================================================= */
window.DISENO=(()=>{
const TINTA='#1b1b1b';
/* principal, claro, acento */
const PAL={ mate:['#2F6BFF','#E4EDFF','#FFC93C'], lengua:['#E4513A','#FFE8E1','#35B5A2'], ciencias:['#25915A','#E2F5E8','#FF9F43'], emociones:['#D6336C','#FFE6EF','#FFC93C'],
  juegos:['#7A4FE0','#EEE7FF','#FFC93C'], evaluar:['#44546F','#E9EDF4','#FFC93C'], aula:['#C8590A','#FFEBDA','#4AA8DA'], escape:['#3B2F73','#E8E4F7','#FFC93C'], apoyos:['#0F8A8A','#DDF4F3','#FFC93C'] };
const NUMS=['#FFD84D','#8CC8FF','#FF9E8A','#A5E0A0','#C9AEF5','#8FE3E3'];
const areas={}; let areaDe=id=>{ if (!areas[id]){ const a=CATALOG.find(x=>x.items.some(i=>i.id===id)); areas[id]=a?a.id:'mate'; } return areas[id]; };
const pal=()=>PAL[areaDe(SH && SH.activity)]||PAL.mate;
const BN=()=>dibPintar();

/* Dos adornos por hoja: un dibujo de dibujos.js o un signo escrito */
const ADORNO={ inNumeros:'123 pato', inUnir:'5 manzana', inJuntar:'flor pollito', inMonedas:'$ k_caramelo', inFiguras:'casa tren', inDia:'sol luna', inGrafico:'123 estrella', inMitad:'manzana queso', inNombre:'lapiz estrella', inBusco:'A estrella', inVocales:'aei abeja', inDictado:'lapiz sol', inPares:'conejo zanahoria', inCuento:'k_cuaderno unicornio', inAnimales:'vaca pez', inPlanta:'brote girasol', inCuerpo:'x_corazon sol', inFlota:'barco iman', inTiempo:'sol nube', inCamino:'casa escuela', inVida:'globo estrella', inBingo:'dado estrella', inTarjetas:'elefante tren', inCarrera:'conejo tortuga', inComienzo:'lapiz flor', inTicket:'sol estrella', inRegistro:'k_cuaderno lapiz', inVinimos:'escuela casa',
  numCien:'100 estrella', numeracion:'123 tren', escribir:'25 lapiz', adivNum:'? foca', patrones:'2·4·6 oruga', multiplos:'×3 conejo', enteros:'−5 montana', conteoDib:'5 pato', cuentaDib:'2+3 flor',
  sumas:'+ manzana', restas:'− banana', mult:'× abeja', div:'÷ uva', tablas:'×7 estrella', mental:'? fuego', kiosco:'k_alfajor k_jugo', dinero:'$ k_caramelo', problemas:'? k_galletitas', uruguay:'nandu playa',
  partesUnidad:'½ naranja', fracciones:'¾ sandia', decimales:'0,5 queso', porcentajes:'% k_figuritas', geoIni:'pelota dado', circulo:'pelota bicicleta', rectas:'k_regla lapiz', cuerposArmar:'dado k_tijera', medidasIni:'k_regla vaso',
  medidas:'cm k_regla', hora:'reloj gallina', recorrido:'conejo zanahoria', plano:'mariposa k_regla', volumen:'dado casa', datosIni:'perro gato', graficos:'helado banana', probabilidad:'dado ?',
  palParecidas:'pato sapo', laQueNoVa:'gato ?', quienDijo:'mono g_globo1', loMismo:'= ?', conectores:'tren lapiz', corregimos:'lapiz k_goma', tapaLibro:'k_cuaderno lapiz', albumPal:'Aa Zz', cursiva:'lapiz k_cuaderno',
  fonologica:'abeja a', silabasPal:'mono ma', letras:'Aa mariposa', caligrafia:'lapiz k_cuaderno', nombrarDib:'sol gato', lecturaIni:'libro gato', ortografia:'b·v lapiz', acentos:'á arbol', diptongo:'ue huevo', puntuacion:'¿? pajaro',
  dictado:'k_cuaderno lapiz', concordancia:'gato perro', clases:'casa rosa', verbos:'delfin pajaro', vocabulario:'libro Aa', formacion:'flor girasol', ordenarOr:'libro tren', sujeto:'oso libro', comprension:'libro luna', produccion:'lapiz k_cuaderno',
  esquemas:'flor sol', animales:'leon tortuga', ciclos:'oruga mariposa', cadenas:'zorro conejo', experimento:'vaso iman', orientacion:'barco casa', lineas:'reloj barco', mapas:'sol barco', mapasUY:'pez playa',
  sopaL:'jirafa mono', crucigrama:'lapiz A', ahorcado:'A ?', ordenar:'Aa raton', pintarNum:'x_arco 7', sopaN:'7 koala', logica:'raton queso', unir:'hormiga rosa', completar:'lapiz k_goma', vf:'V F', bingo:'8 estrella', tarjetas:'k_tijera estrella', juegos:'dado payaso',
  diagnostica:'lapiz libro', evaluacion:'lapiz estrella', tickets:'estrella lapiz', misPreguntas:'? lapiz', rubrica:'estrella lapiz', rubricaBanco:'estrella libro', autoeval:'estrella sol', planilla:'k_cuaderno lapiz', registro:'libro estrella', hojaEscuela:'escuela lapiz', indiceArte:'flor mariposa', cuerpos:'dado casa',
  emMedallas:'m_roseta m_corazon', emPulseras:'estrella x_corazon', emLogros:'estrella x_capa', emSuper:'x_capa estrella', emFlor:'x_flor e_orgullo', apAuto:'e_orgullo estrella', apEmociones:'e_alegria e_enojo', emDiccionario:'e_sorpresa libro', emCaras:'e_alegria lapiz', emCuerpo:'e_calma x_corazon',
  emGlobo:'g_globo1 g_globo5', emDiario:'e_alegria e_tristeza', emCasos:'e_miedo e_orgullo', apSiento:'e_tristeza e_calma', apCalma:'e_calma nube', emRespiro:'nube e_calma', emMandala:'x_flor lapiz', colEscena:'sol pez', colVitral:'mariposa x_arco', colTramas:'tortuga lapiz', colSecreto:'2·4 ?', colMitad:'mariposa k_regla', colDado:'dado e_sorpresa', colIlusion:'ojo ?', colEstaciones:'arbol sol', colTorres:'sol pez', colMezcla:'x_arco lapiz', colTambores:'x_arco e_alegria', colNombre:'Aa lapiz', colMascara:'zorro k_tijera', colSenal:'libro k_tijera', colCamiseta:'pelota estrella', emPlan:'e_enojo e_calma', emFrasco:'x_frasco nube', emAcuerdo:'x_corazon e_carino',
  emMensajes:'x_sobre x_corazon', emGracias:'x_sobre e_carino', apSociales:'e_carino e_verguenza', emJuego:'dado e_alegria', emRueda:'x_flecha e_sorpresa', emDado:'dado e_carino', emMemoria:'e_alegria ?', esAbril:'barco luna', esPiedras:'x_sobre montana', esArtigas:'libro sol', esJura:'libro llave', esFlorida:'lapiz libro', esCuerpo:'x_corazon x_mano', esSolar:'estrella luna', esArroyo:'pez sapo', esBanco:'llave dado', esKiosco:'k_alfajor k_jugo', esCuento:'libro luna', esDetective:'ojo libro', esVuelta:'auto playa', esAmistad:'x_amigos x_corazon', esPrimer:'escuela lapiz', esFinal:'x_caja estrella', reFormas:'casa k_tijera', reTangram:'gato k_tijera', reMosaico:'x_flor k_tijera', reEncajar:'dado k_tijera', reTiras:'123 k_tijera', reMitad:'mariposa k_tijera',
  emClima:'x_sol x_tormenta', emMiedo:'e_miedo x_corazon', emPasos:'x_bandera e_orgullo', emManos:'x_mano x_nube', emTamano:'x_tchico x_tgrande', emTodavia:'x_brote x_bandera', emError:'x_foco x_brote', emLimites:'x_stop x_corazon', emAmistad:'x_amigos x_corazon', emBroma:'e_alegria e_tristeza', emRed:'x_amigos e_carino', emCuidan:'x_puerta x_corazon', emCambio:'x_puerta x_viento', emRecuerdos:'x_caja x_corazon', emLlegamos:'x_puerta e_alegria', emRonda:'x_amigos ?', emRincon:'x_rincon e_calma',
  apTachar:'lapiz manzana', apDistinto:'pato ?', apContar:'123 estrella', apDiferencias:'2 gato', apLaberinto:'raton queso', apInstrucciones:'lapiz ?', apMenos:'lapiz estrella', apContrario:'sol luna', apColores:'x_arco lapiz', apRegla:'? dado', apPasos:'1·2·3 bota', apTamano:'elefante hormiga', apMochila:'k_cartuchera k_cuaderno',
  apSemana:'sol reloj', apSituaciones:'? casa', apNecesito:'paraguas sol', apMemoria:'? elefante', apCompras:'k_jugo manzana', apSeries:'sol luna', apClasificar:'gato pera', apFalta:'? mono', apSudoku:'sol estrella', apAdivinanzas:'? zorro', apCaminos:'perro casa', apCopiar:'lapiz k_regla', apPuntos:'123 estrella', apSombra:'luna gato', apAcciones:'pelota libro',
  apContrarios:'sol luna', apFrases:'libro gato', apEspacio:'pato silla', apAgenda:'reloj sol', apPrimero:'1 2', apRutina:'reloj cama', apPedir:'vaso ?', apJuegos:'dado k_tijera', apMoviles:'Aa k_tijera', apMate:'2+3 dado', apMesa:'Aa libro' };
const LETRA='baloo';
const texto=(els,str,x,y,s,o={})=>els.push({t:'text', x, y, s, str:String(str), ...o});
const rect=(els,x,y,w,h,r,fill,stroke,lw=.5)=>els.push({t:'rect', x, y, w, h, r, fill, stroke, lw});
/* Achica la letra solo si no entra */
const cabe=(str,s,w,b,f)=>Math.min(s, s*w/Math.max(.1,measure(str,s,b,f)));
function circulo(els,cx,cy,r,que){
  const [m]=pal(); rect(els,cx-r,cy-r,2*r,2*r,r,'#ffffff',TINTA,BN()?.3:.8);
  if (DIBUJOS[que]) els.push({t:'img', dib:que, x:cx-r*.72, y:cy-r*.72, w:r*1.44, h:r*1.44});
  else { const s=cabe(que,r*2.6*1.45,r*1.35,true,LETRA); texto(els,que,cx,cy+s*.3528*.31,s,{ a:'center', f:LETRA, b:true, c:BN()?TINTA:m, fijo:true }); }
}
/* ---------- Encabezado ---------- */
const hayArriba=P=> !!P.version || OPT.tarea || [OPT.esc.escuela,OPT.esc.grupo,OPT.esc.docente].some(t=>(t||'').trim());
function medidas(isKey){
  const P=SH, d=P.data||{}, bx=M-3, bw=W-2*M+6, y=hayArriba(P)?14:W<125?7:9;
  const esAp=!!d.ap, cons=(isKey ? 'Para el docente' : d.limpia||(esAp&&!(P.consigna||'').trim()) ? '' : (P.consigna||'').trim());
  const pics=isKey?[]:picsConsigna(P), nc=W>=165?2:1, ch=W<125, r=ch?(cons?6.8:6.4):cons?10.6:8.4, cw=nc*(2*r+1.4)+3;
  const tw=bw-cw-13, L=cons ? wrapText(cons,11,(ch?bw-14:tw)-7-pics.length*11) : [], hc=L.length ? Math.max(pics.length?12:0, 3.2+L.length*4.6) : 0;
  const h=cons ? Math.max(ch?0:27, 15.4+hc+(ch?2.6:3.4)) : ch?16:20;
  const conNombre=!isKey && !d.limpia;
  return { bx, bw, y, h, L, hc, pics, nc, r, tw, conNombre, ch, yn:y+h+(ch?8.5:9.5), inicio: conNombre ? y+h+(ch?14:17) : y+h+7 };
}
function inicio(isKey){
  if (SH.data && SH.data.sinTitulo && !isKey) return 12;
  return medidas(isKey).inicio;
}
function encabezado(els,isKey,pageNo,total){
  if (SH.data && SH.data.portada) return;   // carátulas: la hoja entera es el dibujo
  const P=SH, d=P.data||{}, sinT=!!d.sinTitulo && !isKey, z=medidas(isKey), bn=BN(), [m,,a]=pal();
  const titulo=(isKey?'Respuestas · ':'')+(P.title.trim()||'Actividades');
  if (!sinT){
    // renglón de arriba: versión, escuela y tarea
    const esc=[OPT.esc.escuela, OPT.esc.grupo, OPT.esc.docente && 'Docente: '+OPT.esc.docente].map(t=>(t||'').trim()).filter(Boolean).join('   ·   ');
    if (esc) texto(els,esc,W/2,10.4,cabe(esc,9.5,W-2*M-92),{ a:'center', c:'#444444' });
    if (!bn) rect(els,z.bx+2.3,z.y+2.3,z.bw,z.h,4.5,a);
    rect(els,z.bx,z.y,z.bw,z.h,4.5,bn?'#ffffff':m,TINTA,bn?.35:.9);
    const s=cabe(titulo,z.L.length?30:27,z.tw,true,LETRA);
    texto(els,titulo,z.bx+7,z.y+(z.L.length?12.6:z.h/2+3.3),s,{ f:LETRA, b:true, c:bn?TINTA:'#ffffff', fijo:true });
    if (z.L.length){
      const cy=z.y+15.6, off=z.pics.length*11, pw=Math.max(...z.L.map(l=>measure(l,11)))+off+7;
      rect(els,z.bx+7,cy,pw,z.hc,Math.min(3.9,z.hc/2),'#ffffff',bn?undefined:TINTA,.45);
      z.pics.forEach((p,i)=>els.push({t:'img', dib:'p_'+p, x:z.bx+8.5+i*11, y:cy+z.hc/2-5, w:10, h:10}));
      z.L.forEach((ln,j)=>texto(els,ln,z.bx+(bn&&!off?7.5:10.5)+off,cy+(z.hc-z.L.length*4.6)/2+3.6+j*4.6,11));
    }
    const ad=(ADORNO[P.activity]||'lapiz estrella').split(' ').filter(q=>DIBUJOS[q]||q.length<6);
    ad.slice(0,z.nc).forEach((q,i,l)=>circulo(els,z.bx+z.bw-3-z.r-(l.length-1-i)*(2*z.r+1.4),z.ch&&z.L.length ? z.y+8.4 : z.y+z.h/2,z.r,q));
  }
  if (P.version){
    const lab=String(P.version).length>1 ? P.version : 'Versión '+P.version, tw=measure(lab,9)+7;
    rect(els,M-3,5.2,tw,6.6,3.3,'#ffffff',TINTA,.5); texto(els,lab,M-3+tw/2,9.9,9,{ a:'center', b:true });
  }
  if (OPT.tarea && !isKey && !d.limpia){ const tw=measure('TAREA DOMICILIARIA',8,true)+7;
    rect(els,W-M+3-tw,5.2,tw,6.6,3.3,bn?'#ffffff':a,TINTA,.5); texto(els,'TAREA DOMICILIARIA',W-M+3-tw/2,9.7,8,{ a:'center', b:true }); }
  if (z.conNombre && !sinT){
    const lab=OPT.tarea ? 'Entregar el:' : 'Fecha:', fw=measure(lab,12,true)+2, angosta=W<135, sep=angosta?4:7, x=M-1, der=W-M+1, fx=der-(angosta ? fw+16 : Math.max(56, fw+30)), nw=measure('Nombre:',12,true)+2, y=z.yn;
    texto(els,'Nombre:',x,y,12,{ b:true }); els.push({t:'line', x1:x+nw, y1:y+.8, x2:fx-sep, y2:y+.8, w:.35, c:'#444444'});
    if (P.alumno) texto(els,P.alumno,x+nw+2,y-.4,cabe(P.alumno,13,fx-sep-x-nw-3),{ b:true });
    texto(els,lab,fx,y,12,{ b:true }); els.push({t:'line', x1:fx+fw, y1:y+.8, x2:der, y2:y+.8, w:.35, c:'#444444'});
  }
  if (total>1) texto(els,`Página ${pageNo} de ${total}`,W/2,H-4,8,{ a:'center', c:'#777777' });
  if (OPT.tarea && !isKey) footer(els);
}
/* ---------- Tarjetas y números ---------- */
function numero(els,idx,x,yb){
  const l=7.2; els.push({t:'rect', num:1, x:x-1, y:yb-1.5-l/2, w:l, h:l, r:1.7, fill:BN()?'#ffffff':NUMS[idx%NUMS.length], stroke:TINTA, lw:BN()?.3:.65});
  texto(els,idx+1,x-1+l/2,yb+.05,idx>=99?8:10.5,{ a:'center', b:true, num:1 });
}
const tarjeta=(els,x,y,w,h,fill='#ffffff')=>rect(els,x,y,w,h,3.2,BN()?'#ffffff':fill,TINTA,BN()?.28:.75);

/* ---------- Colores finales de cada elemento ---------- */
const rgb=c=>{ c=String(c).replace('#',''); if (c.length===3) c=[...c].map(q=>q+q).join(''); return [0,2,4].map(i=>parseInt(c.substr(i,2),16)); };
const aHex=l=>'#'+l.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mezcla=(c,q,k)=>{ const A=rgb(c), B=rgb(q); return aHex(A.map((v,i)=>v+(B[i]-v)*k)); };
const lum=c=>{ const [r,g,b]=rgb(c); return (.299*r+.587*g+.114*b)/255; };
const gris=c=>{ const l=rgb(c); return Math.max(...l)-Math.min(...l)<26; };
const memo={};
/* Los colores de base del dibujo pasan al color de la materia */
function deMateria(c){ const k=areaDe(SH.activity)+c; if (memo[k]!==undefined) return memo[k];
  const [m,s]=pal(), q=c.toLowerCase();
  return memo[k]= q==='#cfc8ff' ? mezcla(m,'#ffffff',.58) : ['#5b4bf5','#8a82d6','#3b2db8'].includes(q) ? m : ['#f1efff','#f4f1ff','#f4f4f4'].includes(q) ? s : c; }
function tinta(o){
  if (o.t==='img' || o.fijo) return o;
  if (BN()){   // blanco y negro: sin fondos, líneas finas; queda un gris claro solo donde el relleno significa algo
    if (o.t==='text'){ const l=lum(o.c||'#111'); o.c= l>.93 ? '#ffffff' : l>.7 ? '#b0b0b0' : l>.42 ? '#666666' : '#111111'; }
    else if (o.t==='line'){ const l=lum(o.c||'#000'); o.c= l>.72 ? '#aaaaaa' : l>.45 ? '#777777' : '#222222'; }
    else { if (o.stroke) o.stroke= lum(o.stroke)>.72 ? '#aaaaaa' : '#222222';
      if (o.fill){ const l=lum(o.fill); o.fill= l>.86 ? '#ffffff' : l>.5 ? '#dedede' : gris(o.fill)||l<.15 ? (l<.2?'#222222':'#bdbdbd') : '#bdbdbd'; if (!o.stroke && l<=.86 && l>.5) { o.stroke='#777777'; o.lw=.25; } } }
    return o;
  }
  if (o.c) o.c=deMateria(o.c);
  if (o.fill) o.fill=deMateria(o.fill);
  if (o.stroke){ const antes=o.stroke; o.stroke=deMateria(o.stroke);
    if (o.t==='rect' && antes===o.stroke && o.r>0 && o.w>4 && gris(antes) && lum(antes)<.78){ o.stroke=TINTA; o.lw=Math.max(o.lw||.3,.5); } }
  return o;
}
/* La letra de los títulos: en pantalla y en el PDF */
const L=window.LETRA_TITULO;
try{ const ff=new FontFace('Baloo Hojas',`url(data:font/ttf;base64,${L.ttf})`,{ weight:'700' }); ff.load().then(x=>document.fonts.add(x)).catch(()=>{}); }catch(e){}
const alPDF=doc=>{ doc.addFileToVFS('titulo.ttf',L.ttf); doc.addFont('titulo.ttf',LETRA,'bold'); };
const ancho=ch=>L.anchos[ch]||L.anchos[ch.normalize('NFD')[0]]||560;
return { TINTA, PAL, pal, BN, LETRA, NUMS, areaDe, encabezado, inicio, numero, tarjeta, circulo, tinta, mezcla, texto, rect, cabe, alPDF, ancho };
})();
