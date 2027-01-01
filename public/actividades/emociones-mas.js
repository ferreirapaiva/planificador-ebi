/* «Emociones», segunda parte: miedos y preocupaciones, confianza, límites y amistad, cambios y despedidas, y materiales para todo el grupo.
   «nota» es para quien da la clase: se ve en la pantalla al preparar la hoja y no se imprime. */
(function(){
'use strict';
const { txt, linea, corte, consigna, uni, tomar, mez, poco }=APOYOS.kit;
const { def, Dw, col, parrafo, reng, renglones, PASTEL, CARA }=APOYOS.emo;
const panel=(els,x,y,w,h,c,t,s=14)=>{ els.push({t:'rect', x, y, w, h, r:5, stroke:'#111', lw:.6, fill:col(c)}); if (t) txt(els,t,x+5,y+8.5,s,{a:'left',b:true,w:w-10}); };
/* Renglones entre dos alturas */
const llenar=(els,x,y0,w,y1,al=9.5)=>reng(els,x,y0,w,Math.max(1,Math.floor((y1-y0)/al+.001)+1),al);
/* Una frase y la línea para completarla, en el mismo renglón */
const campo=(els,t,x,y,w,s=13)=>{ txt(els,t,x,y,s,{a:'left',b:true}); const m=measure(t,s,true)+3; linea(els,x+m,y+1,x+w,y+1,.3,'#777'); };
const cuadro=(els,x,y,s=6)=>els.push({t:'rect', x, y, w:s, h:s, r:1.2, stroke:'#111', lw:.5, fill:'#ffffff'});
const redondo=(els,cx,cy,r,t,c='#ffffff',s=13)=>{ els.push({t:'rect', x:cx-r, y:cy-r, w:2*r, h:2*r, r, stroke:'#111', lw:.6, fill:col(c)}); txt(els,String(t),cx,cy+s*.125,s,{b:true}); };
/* Situaciones con casilleros para marcar: columnas a la derecha, con título o dibujo */
function marcar(els,x,y,w,h,l,cols){
  const cw=22, tw=w-cols.length*cw, top=y+9, fh=(h-9)/l.length;
  cols.forEach((c,j)=>txt(els,c,x+tw+j*cw+cw/2,y+5.5,11.5,{b:true,w:cw-1}));
  l.forEach((t,i)=>{ const py=top+i*fh; els.push({t:'rect', x, y:py, w, h:fh-2, r:3, stroke:'#111', lw:.45, fill:col(i%2?'#ffffff':'#f6f6f6')});
    const L=wrapText(t,12.5,tw-6); L.forEach((q,j)=>els.push({t:'text', x:x+4, y:py+(fh-2)/2+1.6-(L.length-1)*2.6+j*5.2, s:12.5, str:q}));
    cols.forEach((_,j)=>cuadro(els,x+tw+j*cw+cw/2-3.2,py+(fh-2)/2-3.2,6.4)); });
}
const SENSIBLE='Que participar sea voluntario: nadie tiene que mostrar ni leer su hoja en voz alta. Si aparece algo que te preocupa, escuchá sin interrogar, no prometas guardar el secreto y hablalo con la dirección. En Uruguay, la Línea Azul del INAU atiende en el 0800 5050.';

/* ---------- Reconocer lo que siento ---------- */
const CLIMA=[['x_sol','Sol'],['x_solnube','Algo nublado'],['x_nube','Nublado'],['x_viento','Viento'],['x_lluvia','Lluvia'],['x_tormenta','Tormenta']];
def('emClima',{ name:'El clima de mi semana', desc:'Dibujar cada día qué clima tuve adentro y notar que siempre cambia.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['pensar','dibujar'],'Las emociones cambian como el clima. Dibujá cada día cómo estuvo tu clima de adentro.');
    panel(els,x,cy,w,36,'#e3f2fd'); const p=w/6; CLIMA.forEach(([k,t],i)=>{ Dw(els,k,x+i*p+(p-23)/2,cy+2.5,23); txt(els,t,x+i*p+p/2,cy+32,11,{b:true,w:p-2}); }); cy+=41;
    const a=(y+h-cy)*.58, cw=(w-4*3)/5; ['Lunes','Martes','Miércoles','Jueves','Viernes'].forEach((t,i)=>{ const px=x+i*(cw+3); panel(els,px,cy,cw,a,PASTEL[i]); txt(els,t,px+cw/2,cy+7.5,13,{b:true,w:cw-3});
      const al=a-11-31; els.push({t:'rect', x:px+2.5, y:cy+11, w:cw-5, h:al, r:3, stroke:'#111', lw:.4, fill:'#ffffff'}); txt(els,'porque',px+cw/2,cy+11+al+6,11,{}); reng(els,px+3,cy+11+al+14,cw-6,2,9); });
    const by=cy+a+5, bh=(y+h-by-4)/2; [['Cuando hay tormenta, me ayuda…','#ffe3c2'],['El sol volvió cuando…','#fff3b0']].forEach(([t,c],i)=>{ const py=by+i*(bh+4); panel(els,x,py,w,bh,c,t); llenar(els,x+5,py+18,w-10,py+bh-4); }); } });

/* ---------- Miedos y preocupaciones ---------- */
def('emMiedo',{ name:'Mi miedo tiene forma', desc:'Dibujar un miedo, ponerle nombre y pensar qué lo achica.', noKey:true, groups:[], gen:()=>({}), nota:SENSIBLE,
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['dibujar','pensar'],'Todas las personas sienten miedo. Dibujá el tuyo como si fuera un personaje.'), H=y+h-cy, a=H*.48, iz=w*.56;
    panel(els,x,cy,iz,a,'#ffffff','Así es mi miedo'); const rx=x+iz+5, rw=w-iz-5, q=(a-8)/3;
    [['Se llama…','#eadcf8'],['Aparece cuando…','#d3f1f4'],['Cuando viene, mi cuerpo…','#ffe3c2']].forEach(([t,c],i)=>{ const py=cy+i*(q+4); panel(els,rx,py,rw,q,c,t,13); llenar(els,rx+5,py+17.5,rw-10,py+q-4,8.5); });
    let by=cy+a+5; panel(els,x,by,w,25,'#fff3b0','Hoy mi miedo es de este tamaño:'); const p=w/5; ['Casi nada','Chico','Mediano','Grande','Enorme'].forEach((t,i)=>{ const r=1.8+i*.75, m=measure(t,11.5), g=x+i*p+(p-m-2*r-2)/2; els.push({t:'rect', x:g, y:by+17-r, w:2*r, h:2*r, r, stroke:'#111', lw:.6, fill:'#ffffff'}); txt(els,t,g+2*r+2,by+18.4,11.5,{a:'left'}); }); by+=30;
    const bh=(y+h-by-4)/2, hw=(w-5)/2; [['Le diría a mi miedo…','#ffd9e6'],['Se achica cuando…','#dff3d8'],['Me acompaña…','#cfe8ff'],['Algo que antes me daba miedo y ya no…','#ffd9d2']].forEach(([t,c],i)=>{ const px=x+(i%2)*(hw+5), py=by+Math.floor(i/2)*(bh+4); panel(els,px,py,hw,bh,c,t,13); llenar(els,px+5,py+17.5,hw-10,py+bh-4,8.5); }); } });

def('emPasos',{ name:'Me animo de a pasos', desc:'Llegar a algo que cuesta con cinco pasos, del más fácil al más difícil.', noKey:true, groups:[], gen:()=>({}), nota:'El primer paso tiene que ser bien fácil, para que salga. Cada quien va a su ritmo: se puede repetir un paso o partirlo en dos. Si el miedo es muy grande o no lo deja hacer su vida de todos los días, conviene hablarlo con la familia.',
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','escribir'],'¿Qué te gustaría animarte a hacer? Escribí cinco pasos chicos, empezando por el más fácil.'), H=y+h-cy-26, n=5, cw=w/n, base=cy+H, alt=i=>H*(.5+i*.07);
    for (let i=0;i<n;i++){ const px=x+i*cw, a=alt(i), py=base-a; els.push({t:'rect', x:px, y:py, w:cw, h:a, r:2, stroke:'#111', lw:.7, fill:col(['#d3f1f4','#dff3d8','#fff3b0','#ffe3c2','#ffd9e6'][i])}); redondo(els,px+cw/2,py+8.5,5.5,i+1); if (!i) txt(els,'El más fácil',px+cw/2,py+20,10.5,{w:cw-3});
      llenar(els,px+3,py+30,cw-6,base-16,9); cuadro(els,px+4,base-10.5,6.5); txt(els,'Lo hice',px+13,base-5.4,12,{a:'left',b:true,w:cw-15}); }
    const gw=cw*3-4, gh=H-alt(2)-5; panel(els,x,cy,gw,gh,'#ffffff','Me gustaría animarme a…',15); llenar(els,x+5,cy+20,gw-10,cy+gh-5,10);
    const ly=base-alt(4), s=Math.min(ly-cy-1,cw*1.1); Dw(els,'x_bandera',x+w-cw/2-s*.5,ly-s*.95,s);
    panel(els,x,base+5,w,21,'#eadcf8'); campo(els,'Si un paso me cuesta, lo parto en dos o le pido ayuda a',x+5,base+17,w-10,13); } });

const CONTROL=['Pedir ayuda','Que llueva en el paseo','Lo que dicen los demás','Lo que yo digo','Practicar un rato más','Quién gana el partido','Cómo trato a los demás','Que un amigo falte','Respirar y esperar','Lo que pasó ayer'];
def('emManos',{ name:'¿Está en mis manos?', desc:'Separar lo que puedo cambiar de lo que no depende de mí.', noKey:true, groups:[], gen:()=>({ l:tomar(CONTROL.filter((_,i)=>[0,3,4,6,8].includes(i)),poco()?2:4).concat(tomar(CONTROL.filter((_,i)=>[1,2,5,7,9].includes(i)),poco()?2:4)).sort(()=>Math.random()-.5) }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['leer','pintar'],'Pintá de verde lo que está en tus manos. Pintá de gris lo que no depende de vos.'); const f=d.l.length/2, fh=15, hw=(w-5)/2;
    d.l.forEach((t,i)=>{ const px=x+(i%2)*(hw+5), py=cy+Math.floor(i/2)*fh; els.push({t:'rect', x:px, y:py, w:hw, h:fh-3.5, r:5.7, stroke:'#111', lw:.6, fill:'#ffffff'}); txt(els,t,px+hw/2,py+7.5,13.5,{b:true,w:hw-8}); }); cy+=f*fh+3;
    const bh=y+h-cy-34; [['En mis manos está…','x_mano','#dff3d8'],['No depende de mí…','x_nube','#e6e9ec']].forEach(([t,k,c],i)=>{ const px=x+i*(hw+5), s=Math.min(hw*.44,bh*.36); panel(els,px,cy,hw,bh,c); Dw(els,k,px+(hw-s)/2,cy+3,s); txt(els,t,px+hw/2,cy+s+11,15,{b:true,w:hw-8}); llenar(els,px+5,cy+s+23,hw-10,cy+bh-5,10); });
    cy+=bh+5; panel(els,x,cy,w,29,'#fff3b0','Hoy elijo ocuparme de algo que sí puedo cambiar:'); reng(els,x+5,cy+21,w-10,1); } });

const PROBLEMAS=['Se me rompió la punta del lápiz.','No encuentro mi cuaderno.','Alguien se lastimó en el patio.','Perdí en un juego.','Una persona me hace sentir en peligro.','Me peleé con un amigo.','Me tocó otro color.','No entiendo la tarea.','Alguien me pega o me amenaza.','Se me volcó el agua.','Dejaron a alguien afuera del juego.','Alguien me pide guardar un secreto que me hace mal.'];
const P_TAM=[0,1,2,0,2,1,0,1,2,0,1,2];
def('emTamano',{ name:'¿De qué tamaño es el problema?', desc:'Distinguir un problema chico, mediano o grande y qué hacer en cada caso.', noKey:true, groups:[], nota:'El tamaño lo decide quien lo vive, así que puede haber más de una respuesta. Lo que pone a alguien en peligro siempre es grande. '+SENSIBLE, gen:()=>({ l:mez([0,1,2].flatMap(t=>tomar(PROBLEMAS.filter((_,i)=>P_TAM[i]===t),poco()?1:2))) }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['leer','marcar'],'Un problema puede ser chico como una piedrita o grande como una montaña.'); const a=(y+h-cy)*.5, fh=a/3;
    [['x_tchico','Chico','Lo puedo resolver yo.','#dff3d8','Por ejemplo:'],['x_tmediano','Mediano','Pido ayuda a alguien.','#fff3b0','Por ejemplo:'],['x_tgrande','Grande','Aviso enseguida a una persona adulta.','#ffd9d2','Le aviso a:']].forEach(([k,t,q,c,e],i)=>{ const py=cy+i*fh, al=fh-4, s=Math.min(al-3,36); panel(els,x,py,w,al,c); Dw(els,k,x+3+(36-s)/2,py+(al-s)/2,s); txt(els,t,x+44,py+9.5,17,{a:'left',b:true}); txt(els,q,x+44,py+17,12.5,{a:'left',w:w-50}); campo(els,e,x+44,py+al-5,w-50,12); });
    cy+=a+2; txt(els,'Marcá de qué tamaño es cada problema. Puede haber más de una respuesta.',x,cy+4,12.5,{a:'left',b:true,w}); marcar(els,x,cy+6,w,y+h-cy-6,d.l,['Chico','Mediano','Grande']); } });

/* ---------- Confiar en mí ---------- */
const TODAVIA=['No sirvo para esto.','Esto es muy difícil.','Me equivoqué otra vez.','A los demás les sale mejor.','Me rindo.','Nunca voy a aprender.','Siempre me sale mal.','Me da vergüenza preguntar.'];
def('emTodavia',{ name:'Todavía no me sale', desc:'Cambiar las frases que desaniman por otras que ayudan a seguir.', noKey:true, groups:[], gen:()=>({ l:tomar(TODAVIA,poco()?2:4) }),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['leer','escribir'],'Cambiá cada frase que desanima por otra que te ayude a seguir. Mirá el ejemplo.'), l=['No me sale.',...d.l,''], H=y+h-cy-28, fh=(H-8)/l.length, iz=w*.36, rx=x+iz+13, rw=w-iz-13;
    txt(els,'En lugar de decir…',x+iz/2,cy+5,13,{b:true,w:iz}); txt(els,'puedo decir…',rx+rw/2,cy+5,13,{b:true});
    l.forEach((t,i)=>{ const py=cy+8+i*fh, a=fh-4; els.push({t:'rect', x, y:py, w:iz, h:a, r:5, stroke:'#111', lw:.6, fill:col('#e6e9ec')}); if (t){ const L=wrapText(t,13.5,iz-8); L.forEach((q,j)=>txt(els,q,x+iz/2,py+a/2+1.7-(L.length-1)*2.8+j*5.6,13.5,{b:true,w:iz-5})); } else { txt(els,'Mi frase:',x+5,py+8,12,{a:'left',b:true}); reng(els,x+5,py+a-5,iz-10,1); }
      linea(els,x+iz+2,py+a/2,x+iz+9.5,py+a/2,1,'#111'); [-1,1].forEach(z=>linea(els,x+iz+10.2,py+a/2,x+iz+7,py+a/2+z*2.6,1,'#111'));
      els.push({t:'rect', x:rx, y:py, w:rw, h:a, r:5, stroke:'#111', lw:.6, fill:col(i?'#ffffff':'#dff3d8')}); if (!i){ const s=Math.min(a-4,24); Dw(els,'x_brote',rx+rw-s-3,py+(a-s)/2,s); const L=wrapText('Todavía no me sale. Puedo probar de otra manera.',13.5,rw-s-12); L.forEach((q,j)=>txt(els,q,rx+5,py+a/2+1.7-(L.length-1)*2.8+j*5.6,13.5,{a:'left',b:true})); } else { const n=a>26?2:1; reng(els,rx+5,py+a-5-(n-1)*10,rw-10,n,10); } });
    const by=y+h-25; panel(els,x,by,w,25,'#fff3b0','Algo que antes no me salía y ahora sí:'); reng(els,x+5,by+19,w-10,1); } });

def('emError',{ name:'El error me enseñó', desc:'Mirar un error sin enojo: qué pasó, qué aprendí y qué pruebo ahora.', noKey:true, groups:[], gen:()=>({}),
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','escribir'],'Pensá en algo que no te salió. Mirá qué te puede enseñar.'), fh=(y+h-cy-26)/4;
    [['Lo que quería hacer','#cfe8ff','x_bandera'],['Lo que pasó','#ffd9d2','x_lluvia'],['Lo que aprendí','#fff3b0','x_foco'],['Lo que voy a probar ahora','#dff3d8','x_brote']].forEach(([t,c,k],i)=>{ const py=cy+i*fh, a=fh-7, s=Math.min(a-6,34); panel(els,x,py,w,a,c); redondo(els,x+9,py+9,5.5,i+1); txt(els,t,x+18,py+10.8,16,{a:'left',b:true}); Dw(els,k,x+w-s-4,py+(a-s)/2,s); llenar(els,x+6,py+22,w-s-18,py+a-5,10);
      if (i<3) [-1,1].forEach(z=>linea(els,x+w/2,py+fh-1.2,x+w/2+z*4,py+fh-4.6,1.1,'#111')); });
    const by=y+h-25; panel(els,x,by,w,25,'#ffd9e6','Si a alguien le pasa lo mismo, yo le diría:'); reng(els,x+5,by+19,w-10,1); } });

/* ---------- Convivir ---------- */
const NOES=['No, gracias.','No me gusta. Basta, por favor.','Ahora no quiero jugar a eso.','Prefiero que no me toques.','Te lo presto después.','Necesito estar un rato a solas.'];
const LIMITES=['Alguien te saca tus cosas sin pedir permiso.','Te quieren dar un abrazo y no tenés ganas.','Un compañero te pide que copies la tarea por él.','Te dicen un apodo que no te gusta.','Insisten para que hagas algo que no querés.','Te interrumpen cada vez que hablás.'];
def('emLimites',{ name:'Digo que no con respeto', desc:'Frases para poner un límite y para pedir lo que necesito.', noKey:true, groups:[], nota:'Ayuda practicar las frases en voz alta, en parejas. Aclarar que si alguien no respeta un «no», siempre se puede pedir ayuda a una persona adulta.', gen:()=>({ l:tomar(LIMITES,2) }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['hablar','marcar'],'Decir que no también es cuidarse. Marcá las frases que te gustaría usar.'); const H=y+h-cy, a=H*.3, b=H*.3, c=H-a-b, s=Math.min(a-12,38);
    panel(els,x,cy,w,a-4,'#ffd9d2','Para decir que no'); Dw(els,'x_stop',x+w-s-4,cy+(a-4-s)/2,s); const p=(a-18.5)/6; NOES.forEach((t,i)=>{ cuadro(els,x+6,cy+12.5+i*p,5.4); txt(els,t,x+15,cy+16.9+i*p,12.5,{a:'left',w:w-s-24}); });
    cy+=a; panel(els,x,cy,w,b-4,'#cfe8ff','Para pedir lo que necesito'); const q=(b-18)/3; ['Cuando…','Yo me siento…','Te pido que…'].forEach((t,i)=>campo(els,t,x+6,cy+11+q*(i+1)-3,w-12,13));
    cy+=b; const fh=c/2; d.l.forEach((t,i)=>{ const py=cy+i*fh, al=fh-(i?0:4); panel(els,x,py,w,al,PASTEL[i?0:3],t,13); txt(els,'Yo le diría:',x+5,py+17.5,12,{a:'left'}); llenar(els,x+5,py+(al>36?27:al-5),w-10,py+al-4,10); }); } });

const AMIGOS=['Invitar a jugar a quien está solo.','Reírse cuando alguien se equivoca.','Guardar un secreto lindo.','Contar cosas de otro sin permiso.','Alegrarse de lo que le sale bien.','Dejar a alguien afuera a propósito.','Pedir perdón si lastimé.','Obligar a elegir entre dos amigos.','Preguntar «¿cómo estás?»','Burlarse de cómo habla o se viste.','Escuchar sin interrumpir.','Romper algo y echarle la culpa a otro.'];
def('emAmistad',{ name:'La amistad se cuida', desc:'Qué ayuda y qué lastima en una amistad.', noKey:true, groups:[], gen:()=>({ l:mez([...tomar(AMIGOS.filter((_,i)=>i%2===0),poco()?2:4),...tomar(AMIGOS.filter((_,i)=>i%2),poco()?2:4)]) }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['leer','marcar'],'¿Ayuda o lastima a una amistad? Marcá.'); const a=(y+h-cy)*.52; marcar(els,x,cy,w,a,d.l,['Ayuda','Lastima']); cy+=a+4;
    const H=y+h-cy, s=Math.min(H*.5,48); panel(els,x,cy,w,s+4,'#d3f1f4','Soy buena compañía cuando…'); Dw(els,'x_amigos',x+w-s-3,cy+2,s); llenar(els,x+5,cy+19,w-s-16,cy+s-1,10); cy+=s+8;
    const bh=y+h-cy, hw=(w-5)/2; [['Me gusta que conmigo…','#ffe3c2'],['Esta semana voy a…','#ffd9e6']].forEach(([t,c],i)=>{ const px=x+i*(hw+5); panel(els,px,cy,hw,bh,c,t); llenar(els,px+5,cy+18.5,hw-10,cy+bh-5,9.5); }); } });

const BROMAS=['Dos amigos se dicen apodos y a los dos les divierte.','Le esconden la mochila todos los días a la misma persona.','Le hacen una adivinanza y se ríen todos juntos.','Suben una foto de alguien sin permiso.','Le dicen «era un chiste» a alguien que llora.','Se disfrazan para hacer reír al grupo.','Imitan cómo habla un compañero para burlarse.','Le cantan una canción graciosa y la canta también.','Le dijeron que pare y siguieron.'];
const B_DANO=[0,1,0,1,1,0,1,0,1];
def('emBroma',{ name:'¿Broma o daño?', desc:'Distinguir un chiste compartido de algo que lastima, y saber qué hacer.', noKey:true, groups:[], nota:'No uses casos del propio grupo ni nombres. Si alguien cuenta que le pasa, atendelo a solas y avisá a la dirección. No conviene sentar a hablar juntos a quien lastima y a quien fue lastimado sin prepararlo antes.', gen:()=>({ l:mez([0,1].flatMap(v=>tomar(BROMAS.filter((_,i)=>B_DANO[i]===v),poco()?1:v?3:2))) }),
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['leer','pensar'],'Una broma es de todos. Si alguien la pasa mal, ya no es una broma.'); const H=y+h-cy, a=Math.max(H*.19,37), hw=(w-5)/2;
    [['Es una broma si…',['se ríen todos,','nadie siente vergüenza,','paran si alguien dice basta.'],'#dff3d8'],['Es un daño si…',['alguien la pasa mal,','se repite muchas veces,','le piden que pare y sigue.'],'#ffd9d2']].forEach(([t,l,c],i)=>{ const px=x+i*(hw+5); panel(els,px,cy,hw,a-4,c,t,15); l.forEach((q,j)=>txt(els,'• '+q,px+5,cy+16+j*6.6,12.5,{a:'left',w:hw-9})); }); cy+=a+1;
    const m=H*.44; marcar(els,x,cy,w,m,d.l,['Broma','Daño']); cy+=m+4; const bh=y+h-cy, s=Math.min(bh-26,34); panel(els,x,cy,w,bh,'#fff3b0','Si algo me lastima, o lastima a otra persona…',15); Dw(els,'x_stop',x+w-s-5,cy+5,s);
    const p=(bh-25)/3; ['Digo «basta, no me gusta».','Me alejo y busco compañía.','Aviso a una persona adulta. Avisar es cuidar.'].forEach((t,i)=>{ redondo(els,x+9,cy+16+i*p,4,i+1,'#ffffff',11); txt(els,t,x+16,cy+17.6+i*p,13,{a:'left',w:w-s-26}); }); campo(els,'Le puedo avisar a',x+5,cy+bh-5,w-10,13); } });

def('emRed',{ name:'Mi red de confianza', desc:'Las personas a las que les puedo contar lo que me pasa.', noKey:true, groups:[], gen:()=>({}), nota:'Cada estudiante completa los lugares que quiera; no hace falta llenarlos todos. Si alguien no encuentra a quién poner, ofrecete vos o pensá con esa persona quién de la escuela podría ser. '+SENSIBLE,
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['pensar','escribir'],'¿A quién le podés contar lo que te pasa? Escribí o dibujá a esas personas.'), H=y+h-cy-38, cx=x+w/2, my=cy+H/2, L=['En mi casa','En la escuela','En mi barrio','Alguien que vive lejos','Un amigo o una amiga','Otra persona adulta'], cw=w*.37, ch=H/3-6, pos=i=>[i%2?x+w-cw:x, cy+Math.floor(i/2)*(H/3)];
    L.forEach((_,i)=>{ const [a,b]=pos(i); els.push({t:'line', x1:cx, y1:my, x2:a+cw/2, y2:b+ch/2, w:2.6, c:'#f5a3bd'}); });
    L.forEach((t,i)=>{ const [a,b]=pos(i); panel(els,a,b,cw,ch,PASTEL[i]); txt(els,t,a+cw/2,b+8,13,{b:true,w:cw-6}); els.push({t:'rect', x:a+4, y:b+12, w:cw-8, h:ch-16, r:3, stroke:'#111', lw:.4, fill:'#ffffff'}); });
    const r=w*.105; els.push({t:'rect', x:cx-r, y:my-r, w:2*r, h:2*r, r, stroke:'#111', lw:.8, fill:col('#ffd9e6')}); txt(els,'Yo',cx,my+2.6,22,{b:true});
    const by=y+h-37; panel(els,x,by,w,37,'#fff3b0'); campo(els,'Si algo me preocupa, primero le cuento a',x+5,by+12,w-10,13); campo(els,'Si no me escucha, le cuento a',x+5,by+22.5,w-10,13); txt(els,'Los secretos que hacen mal no se guardan: se cuentan.',x+w/2,by+32,13,{b:true,w:w-10}); } });

/* ---------- Familia, cambios y despedidas ---------- */
def('emCuidan',{ name:'Las personas que me cuidan', desc:'Para cualquier familia: quiénes me cuidan, vivan o no en mi casa.', noKey:true, groups:[], gen:()=>({}), nota:'Sirve para todas las familias, también con madres y padres separados o si cuida otra persona. Evitá pedir «mamá y papá». '+SENSIBLE,
  draw(els,d,x,y,w,h){ const cy=y+consigna(els,x,y,w,['dibujar','escribir'],'Dibujá a las personas que te cuidan. Pueden vivir en tu casa, en otra casa o lejos.'), H=y+h-cy-34, hw=(w-5)/2, a=H/2;
    for (let i=0;i<4;i++){ const px=x+(i%2)*(hw+5), py=cy+Math.floor(i/2)*a, al=a-5; panel(els,px,py,hw,al,['#fff3b0','#cfe8ff','#dff3d8','#ffe3c2'][i]); els.push({t:'rect', x:px+4, y:py+4, w:hw-8, h:al-31, r:3, stroke:'#111', lw:.5, fill:'#ffffff'}); campo(els,'Se llama',px+5,py+al-17,hw-10,12); campo(els,'Me cuida cuando',px+5,py+al-6,hw-10,12); }
    const by=y+h-34, s=28; panel(els,x,by,w,34,'#ffd9e6','Lo que más nos gusta hacer es…'); Dw(els,'x_corazon',x+w-s-3,by+3,s); reng(els,x+5,by+18.5,w-s-14,2,10); } });

def('emCambio',{ name:'Algo cambió', desc:'Para una mudanza, una separación, una escuela nueva u otro cambio.', noKey:true, groups:[], gen:()=>({}), nota:SENSIBLE,
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['pensar','escribir'],'Los cambios pueden traer muchas emociones juntas. Contá el tuyo con palabras o dibujos.');
    panel(els,x,cy,w,26,'#d3f1f4','Lo que cambió es…'); reng(els,x+5,cy+19.5,w-10,1); cy+=31; const H=y+h-cy, a=H*.48, cw=(w-8)/3;
    [['Ahora es distinto','#ffe3c2'],['Sigue igual','#dff3d8'],['Me gustaría','#cfe8ff']].forEach(([t,c],i)=>{ const px=x+i*(cw+4); panel(els,px,cy,cw,a,c); txt(els,t,px+cw/2,cy+8.5,14,{b:true,w:cw-6}); els.push({t:'rect', x:px+3.5, y:cy+13, w:cw-7, h:a-17, r:3, stroke:'#111', lw:.4, fill:'#ffffff'}); }); cy+=a+5;
    const fh=H*.26; panel(els,x,cy,w,fh,'#ffffff','Siento… (podés rodear más de una)',13.5); const l=[0,1,2,3,13,5].map(i=>CARA[i]), p=w/6, s=Math.min(p-5,fh-20); l.forEach(([k,t],i)=>{ Dw(els,k,x+i*p+(p-s)/2,cy+11,s); txt(els,t,x+i*p+p/2,cy+fh-3.5,11,{b:true,w:p-2}); }); cy+=fh+5;
    const bh=y+h-cy, hw=(w-5)/2; [['Lo que necesito es…','#fff3b0'],['Me acompaña…','#ffd9e6']].forEach(([t,c],i)=>{ const px=x+i*(hw+5); panel(els,px,cy,hw,bh,c,t); llenar(els,px+5,cy+18.5,hw-10,cy+bh-5,9.5); }); } });

def('emRecuerdos',{ name:'Mi caja de recuerdos', desc:'Para recordar a una persona, una mascota o un lugar que se extraña.', noKey:true, groups:[], gen:()=>({}), nota:'Conviene avisar antes a la familia si hubo una pérdida reciente. Extrañar no tiene apuro: se puede dejar la hoja y volver otro día. '+SENSIBLE,
  draw(els,d,x,y,w,h){ let cy=y+consigna(els,x,y,w,['pensar','dibujar'],'Guardá en la caja lo que querés recordar. Podés dibujar, escribir o pegar una foto.'); campo(els,'Esta caja es para recordar a',x,cy+4,w,14); cy+=8;
    const s=Math.min(w*1.06,y+h-cy-58), bx=x+(w-s)/2; Dw(els,'x_caja',bx,cy-s*.06,s); els.push({t:'rect', x:bx+s*.175, y:cy+s*.35, w:s*.65, h:s*.475, r:4, stroke:'#111', lw:.4, fill:'#ffffff'}); cy+=s*.92;
    const bh=(y+h-cy-4)/2; [['Un momento lindo que tuvimos…','#fff3b0'],['Cuando extraño, me hace bien…','#cfe8ff']].forEach(([t,c],i)=>{ const py=cy+i*(bh+4); panel(els,x,py,w,bh,c,t); llenar(els,x+5,py+18.5,w-10,py+bh-4,9.5); }); } });

/* ---------- Para todo el grupo ---------- */
def('emLlegamos',{ name:'¿Cómo llegamos hoy?', desc:'Un cartel para que cada uno ponga su nombre al entrar, y los nombres para recortar.', noKey:true, limpia:true, sinConsigna:true,
  nota:'Pegá el cartel a la altura de los niños. Poné cinta o un broche detrás de cada nombre para poder moverlo. Nadie tiene que explicar por qué eligió una cara.',
  groups:[uni('modo','Hoja',[['cartel','El cartel'],['nombres','Los nombres para recortar']])],
  hojas(sel,n){ if (sel.modo!=='nombres') return Array.from({length:n},()=>({ m:'cartel' })); const l=LISTA.nombres.map(z=>String(z).trim()).filter(Boolean), t=l.length?Math.ceil(l.length/24):n; return Array.from({length:t},(_,i)=>({ m:'nombres', l:Array.from({length:24},(_,j)=>l[i*24+j]||''), i })); },
  draw(els,d,x,y,w,h){ if (d.m==='nombres'){ const cw=w/3, ch=h/8; d.l.forEach((t,i)=>{ const px=x+(i%3)*cw, py=y+Math.floor(i/3)*ch; corte(els,px,py,cw,ch); els.push({t:'rect', x:px+2.5, y:py+2.5, w:cw-5, h:ch-5, r:5, stroke:'#111', lw:.6, fill:col(PASTEL[i%8])}); if (t) txt(els,t,px+cw/2,py+ch/2+2.4,19,{b:true,w:cw-12}); else linea(els,px+9,py+ch/2+4,px+cw-9,py+ch/2+4,.35,'#777'); }); return; }
    const hw=(w-5)/2, fh=(h-10)/3; [[0,'Con alegría',0],[5,'En calma',3],[11,'Con cansancio',1],[1,'Con tristeza',7],[2,'Con enojo',2],[3,'Con preocupación',4]].forEach(([k,t,c],i)=>{ const px=x+(i%2)*(hw+5), py=y+Math.floor(i/2)*fh, a=fh-4, s=Math.min(28,a*.42); panel(els,px,py,hw,a,PASTEL[c]); Dw(els,CARA[k][0],px+3,py+2.5,s); txt(els,t,px+s+7,py+s/2+4.5,17,{a:'left',b:true,w:hw-s-11}); els.push({t:'rect', x:px+4, y:py+s+5, w:hw-8, h:a-s-9, r:3, stroke:'#111', lw:.4, fill:'#ffffff'}); });
    txt(els,'Pongo mi nombre donde me siento hoy. Puedo cambiarlo durante el día.',x+w/2,y+h-3,13,{b:true,w}); } });

const RONDA={ conocernos:['¿Qué te hace reír mucho?','Si fueras un animal, ¿cuál serías?','¿Qué te gusta hacer cuando llueve?','¿Cuál es tu comida favorita?','¿Qué canción te pone contento o contenta?','¿Qué te gustaría aprender este año?','¿A qué te gusta jugar en el recreo?','Contá algo que sabés hacer muy bien.','¿Qué lugar te gusta mucho?','Si pudieras inventar algo, ¿qué sería?','¿Qué olor te trae un recuerdo lindo?','¿Qué personaje te gustaría conocer?'],
  sentir:['¿Qué fue lo mejor de tu semana?','¿Qué te ayuda cuando te enojás?','¿Cuándo te sentiste valiente?','¿Cómo sabés que alguien está triste?','¿Qué te da calma?','¿Qué te sorprendió hace poco?','Agradecele algo a alguien del grupo.','¿Qué hacés cuando algo no te sale?','¿Qué te gustaría que te digan cuando estás mal?','¿De qué te sentís orgulloso u orgullosa?','¿Qué emoción te cuesta más?','¿Cómo te das cuenta de que estás nervioso o nerviosa?'],
  convivir:['¿Qué hace que te sientas parte del grupo?','¿Cómo recibirías a alguien nuevo?','¿Qué podemos hacer si dos quieren lo mismo?','¿Qué es para vos ser justo?','¿Cómo pedís perdón?','¿Qué regla inventarías para el recreo?','Contá algo bueno que viste hacer a un compañero.','¿Cómo nos damos cuenta de que alguien quedó afuera?','¿Qué hacés si te cuentan un problema?','¿Cuándo está bien pedir ayuda?','¿Qué podemos mejorar como grupo?','¿Qué palabras hacen bien?'] };
def('emRonda',{ name:'Tarjetas para la ronda', desc:'Preguntas cortas para recortar y conversar en grupo.', noKey:true, limpia:true, sinConsigna:true,
  nota:'Acordá antes las reglas: habla quien tiene la tarjeta, los demás escuchan, y siempre se puede decir «paso».',
  groups:[uni('tema','Preguntas',[['conocernos','Para conocernos'],['sentir','Lo que sentimos'],['convivir','Vivir en grupo'],['todas','Mezcladas']]),{ id:'propias', label:'Preguntas propias (opcional)', type:'texto', rows:4, placeholder:'Una por renglón. Salen antes que las de la lista.', def:'' }],
  hojas(sel,n){ const l=[...renglones(sel.propias).map(t=>t.slice(0,80)),...mez(RONDA[sel.tema]||Object.values(RONDA).flat())]; return Array.from({length:n},(_,i)=>({ l:Array.from({length:8},(_,j)=>l[(i*8+j)%l.length]) })); },
  draw(els,d,x,y,w,h){ const cw=w/2, ch=h/4, D=['e_alegria','x_amigos','e_sorpresa','x_sobre','e_carino','x_foco','e_orgullo','x_arco']; d.l.forEach((t,i)=>{ const px=x+(i%2)*cw, py=y+Math.floor(i/2)*ch, s=Math.min(ch*.42,26); corte(els,px,py,cw,ch); panel(els,px+3,py+3,cw-6,ch-6,PASTEL[(i*3)%8]); Dw(els,D[i],px+cw/2-s/2,py+5.5,s); const L=wrapText(t,16,cw-18), al=ch-s-12; L.forEach((q,j)=>txt(els,q,px+cw/2,py+s+7+al/2+2-(L.length-1)*3.4+j*6.8,16,{b:true,w:cw-12})); }); } });

const ELIJO=[['respirar','Respiro despacio'],['agua','Tomo agua'],['dibujar','Dibujo'],['leer','Miro un libro'],['abrazar','Pido un abrazo'],['escuchar','Escucho el silencio'],['descansar','Descanso un rato'],['hablar','Pido hablar con alguien']];
def('emRincon',{ name:'El rincón de la calma', desc:'Carteles para armar en el salón un lugar tranquilo y saber cómo usarlo.', noKey:true, limpia:true, sinConsigna:true,
  nota:'El rincón es para cuidarse, no un castigo: cada uno va cuando lo necesita, nadie manda a nadie. Alcanza con un almohadón, hojas, lápices y estos carteles. Mostrale al grupo cómo se usa antes de estrenarlo.',
  groups:[uni('modo','Hoja',[['cartel','Cartel con los pasos'],['elijo','Tarjetas para elegir qué hacer'],['acuerdos','Nuestros acuerdos']])], gen:sel=>({ m:sel.modo }),
  draw(els,d,x,y,w,h){ if (d.m==='elijo'){ const cw=w/2, ch=h/4; ELIJO.forEach(([k,t],i)=>{ const px=x+(i%2)*cw, py=y+Math.floor(i/2)*ch, s=ch-22; corte(els,px,py,cw,ch); panel(els,px+3,py+3,cw-6,ch-6,PASTEL[i]); APOYOS.kit.img(els,k,px+(cw-s)/2,py+6,s); txt(els,t,px+cw/2,py+ch-7.5,16,{b:true,w:cw-12}); }); return; }
    const s=Math.min(h*.36,w*.5), top=(t,c)=>{ panel(els,x,y,w,s+8,c); Dw(els,'x_rincon',x+5,y+4,s); parrafo(els,t,x+s+12,y+s/2-5,w-s-18,19,{b:true}); return y+s+13; };
    if (d.m==='acuerdos'){ const cy=top('Lo cuidamos entre todos.','#dff3d8'), l=['Vengo cuando lo necesito.','Entra una persona por vez.','Hablo bajito o hago silencio.','Dejo todo en su lugar.','',''], fh=(y+h-cy)/l.length; l.forEach((t,i)=>{ const py=cy+i*fh, a=fh-3.5; panel(els,x,py,w,a,PASTEL[i]); redondo(els,x+10,py+a/2,Math.min(6,a*.36),i+1); if (t) txt(els,t,x+21,py+a/2+2.3,18,{a:'left',b:true,w:w-28}); else linea(els,x+21,py+a/2+4,x+w-8,py+a/2+4,.35,'#777'); }); return; }
    const cy=top('Un lugar para volver a estar bien.','#cfe8ff'), l=[['Paro y respiro tres veces.','respirar','#d3f1f4'],['Pienso: ¿qué siento?','pensar','#eadcf8'],['Elijo algo que me haga bien.','dibujar','#fff3b0'],['Vuelvo cuando me siento mejor.','amigos','#dff3d8']], fh=(y+h-cy)/4; l.forEach(([t,k,c],i)=>{ const py=cy+i*fh, a=fh-4, q=a-5; panel(els,x,py,w,a,c); redondo(els,x+12,py+a/2,7,i+1,'#ffffff',18); APOYOS.kit.img(els,k,x+24,py+2.5,q); txt(els,t,x+30+q,py+a/2+2.5,20,{a:'left',b:true,w:w-q-37}); }); } });
})();
