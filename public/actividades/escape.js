/* «Salas de Escape»: juegos en papel con una misión, desafíos encadenados y un candado de letras.
   Cada desafío da un número de dos cifras: es el sobre que sigue y, en la hoja del equipo, una letra.
   Acá está el mecanismo; las historias están en escape-historias.js.
   Los números, la clave, el camino y las pistas de los personajes se sortean cada vez. */
(function(){
'use strict';
const { txt, linea, corte, uni, tomar, mez, uno }=APOYOS.kit;
const { def, Dw, col, parrafo, PASTEL }=APOYOS.emo;
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const suma=l=>l.reduce((a,b)=>a+b,0);
const dosCifras=n=>Number.isInteger(n) && n>=10 && n<=99;

/* ---------- Piezas de dibujo ---------- */
const caja=(els,x,y,w,h,c='#ffffff',r=3,lw=.6)=>els.push({t:'rect',x,y,w,h,r,stroke:'#111',lw,fill:col(c)});
const panel=(els,x,y,w,h,c,t,s=14)=>{ caja(els,x,y,w,h,c,4); if (t) txt(els,t,x+5,y+8.5,s,{a:'left',b:true,w:w-10}); };
const redondo=(els,cx,cy,r,t,c,s=13)=>{ caja(els,cx-r,cy-r,2*r,2*r,c,r); txt(els,String(t),cx,cy+s*.125,s,{b:true}); };
const centrado=(els,t,cx,y,w,s,al=s*.42,o={})=>{ const l=wrapText(t,s,w); l.forEach((q,j)=>txt(els,q,cx,y+(j-(l.length-1)/2)*al,s,{w,...o})); return l.length; };
const izquierda=(els,t,x,cy,w,s,o={})=>{ const al=s*.42, l=wrapText(t,s,w); l.forEach((q,j)=>txt(els,q,x,cy+s*.125+(j-(l.length-1)/2)*al,s,{a:'left',...o})); };
let rotulo=0;   // lo que ocupa «Juego A» a la derecha del título
function cabeza(els,x,y,w,et,t,c){ w-=rotulo; const m=measure(et,12,true)+10; caja(els,x,y,m,9,c,4.5); txt(els,et,x+m/2,y+6.1,12,{b:true}); txt(els,t,x+m+5,y+6.8,17,{a:'left',b:true,w:w-m-6}); return 15; }
function bandera(els,x,y,w,h){ ['#4aa3df','#ffffff','#e5484d'].forEach((c,i)=>els.push({t:'rect',x,y:y+i*h/3,w,h:h/3,r:0,stroke:'#111',lw:.5,fill:col(c)})); txt(els,'LIBERTAD O MUERTE',x+w/2,y+h/2+1.9,14,{b:true,w:w-6}); }
function bulto(els,k,cx,cy,s){   // barril, bolsa, caja o un dibujo
  if (k==='barril'){ caja(els,cx-s*.32,cy-s*.5,s*.64,s,'#c98b4a',s*.2); [-.24,.24].forEach(f=>linea(els,cx-s*.32,cy+s*f,cx+s*.32,cy+s*f,.6,'#111')); }
  else if (k==='bolsa'){ caja(els,cx-s*.42,cy-s*.32,s*.84,s*.84,'#efe0b9',s*.28); caja(els,cx-s*.18,cy-s*.56,s*.36,s*.28,'#efe0b9',.8); }
  else if (k==='caja'){ caja(els,cx-s*.5,cy-s*.44,s,s*.9,'#dcae6b',.8); [-.14,.16].forEach(f=>linea(els,cx-s*.5,cy+s*f,cx+s*.5,cy+s*f,.5,'#111')); }
  else Dw(els,k,cx-s/2,cy-s/2,s);
}
const cuentas=(els,x,y,w,h)=>{ if (h>14) panel(els,x,y,w,h,'#ffffff','Espacio para las cuentas'); };

/* ---------- Números en palabras, sin tildes: así se leen en el mensaje en clave ---------- */
const UNI=['','UNO','DOS','TRES','CUATRO','CINCO','SEIS','SIETE','OCHO','NUEVE'], ESP=['DIEZ','ONCE','DOCE','TRECE','CATORCE','QUINCE','DIECISEIS','DIECISIETE','DIECIOCHO','DIECINUEVE'], DEC=['','','VEINTE','TREINTA','CUARENTA','CINCUENTA','SESENTA','SETENTA','OCHENTA','NOVENTA'];
const enPalabras=n=>{ const d=Math.floor(n/10), u=n%10; return d===1?ESP[u]:!u?DEC[d]:d===2?'VEINTI'+UNI[u]:DEC[d]+' Y '+UNI[u]; };

/* Números distintos para las tarjetas, de modo que los que hay que sumar den dos cifras */
function puntajes(buenos,total,min,max){
  for (;;){ const l=tomar(Array.from({length:max-min+1},(_,i)=>min+i),total), r=suma(l.slice(0,buenos)); if (dosCifras(r) && r!==suma(l)) return { l, r }; }
}

/* ---------- Los trece tipos de desafío ----------
   gen(c,n): sortea los datos («n» es el nivel: a, b o c) y deja la respuesta en «r».
   draw: el cuerpo de la hoja. sol: la explicación para la guía. pistas: dos ayudas. q: la pregunta del pie. */
const T={};

T.cuentas={ q:()=>'¿Cuánto falta para llegar al total?',
  gen(c,n){ const it=c.items.map(()=>n==='a'?[ri(2,5),ri(2,6)]:n==='b'?[ri(4,8),ri(11,45)]:[ri(4,9),ri(46,130)]), s=suma(it.map(([a,b])=>a*b)), r=n==='a'?ri(10,40):ri(12,98); return { it, s, r, cap:s+r, malos:[r+10,r-10] }; },
  intro:(c,d)=>c.i.replace('{cap}',d.cap),
  draw(els,c,d,x,y,w,h){ const cw=(w-10)/3, alto=64; c.items.forEach(([nom,cada,dib],i)=>{ const [n,v]=d.it[i], px=x+i*(cw+5); panel(els,px,y,cw,alto,PASTEL[i+1]); txt(els,`${n} ${nom}`,px+cw/2,y+10,16,{b:true,w:cw-6}); txt(els,`${v} ${cada}`,px+cw/2,y+17,13,{w:cw-5});
      const cs=n<=2?n:n<=4?2:n<=6?3:n<=8?4:5, fs=Math.ceil(n/cs), pw=(cw-6)/cs, ph=(alto-22)/fs, s=Math.min(pw*.82,ph*.8,17); for (let j=0;j<n;j++) bulto(els,dib,px+3+(j%cs)*pw+pw/2,y+20.5+Math.floor(j/cs)*ph+ph/2,s); }); cuentas(els,x,y+alto+5,w,h-alto-5); },
  sol:(c,d)=>`${d.it.map(([a,b])=>a*b).join(' + ')} = ${d.s}. ${d.cap} − ${d.s} = ${d.r}.`,
  pistas:(c,d)=>[`Calculen cada grupo por separado: ${d.it.map(([a,b])=>`${a} × ${b}`).join(', ').replace(/, ([^,]*)$/,' y $1')}.`,`Sumen los tres resultados y réstenle el total a ${d.cap}.`] };

T.maquina={ q:()=>'¿Qué número sale al final?',
  gen(c,n){ const pasos=n==='c'?7:5, tope=n==='a'?100:n==='b'?400:1500;
    for (;;){ let v=n==='a'?ri(10,40):ri(6,30), ini=v, l=[], ult='';
      for (let i=0;i<pasos;i++){ const o=uno((n==='a'?['+','−']:['+','−','×','÷']).filter(q=>n==='a'||q!==ult)), k=o==='×'||o==='÷'?ri(2,n==='c'?9:5):n==='a'?ri(3,25):ri(5,n==='c'?120:60), q=o==='+'?v+k:o==='−'?v-k:o==='×'?v*k:v/k; if (!Number.isInteger(q)||q<2||q>tope||l.some(p=>p[1]===k)){ l=null; break; } v=q; ult=o; l.push([o,k,v]); }
      if (l && dosCifras(v) && (n==='a' || (l.some(p=>p[0]==='×') && l.some(p=>p[0]==='÷')))) return { ini, l, r:v, malos:[l[l.length-2][2]] }; } },
  draw(els,c,d,x,y,w,h){ const n=d.l.length+1, a=Math.min(25,h/n), fh=a-5, cx=x+w/2; [['',null,d.ini],...d.l].forEach(([o,k],i)=>{ const py=y+(h-n*a)/2+i*a;
      if (!i){ txt(els,'Entra',cx-44,py+fh/2+2,14.5,{b:true}); caja(els,cx+4,py,40,fh,'#fff3b0',3,.8); txt(els,String(d.ini),cx+24,py+fh/2+2.4,20,{b:true}); }
      else { caja(els,cx-66,py,44,fh,PASTEL[i%PASTEL.length]); txt(els,`${o} ${k}`,cx-44,py+fh/2+2.2,18,{b:true}); linea(els,cx-20,py+fh/2,cx,py+fh/2,.7,'#111'); linea(els,cx,py+fh/2,cx-3,py+fh/2-2,.7,'#111'); linea(els,cx,py+fh/2,cx-3,py+fh/2+2,.7,'#111'); caja(els,cx+4,py,40,fh,'#ffffff',3,i===n-1?1.1:.6); if (i===n-1) txt(els,'Sale',cx+56,py+fh/2+2,14.5,{b:true}); } }); },
  sol:(c,d)=>`${d.ini} ${d.l.map(([o,k,v])=>`${o} ${k} = ${v}`).join('; ')}.`,
  pistas:(c,d)=>['Hagan un paso por vez y anoten cada resultado en su recuadro.',`Después del tercer paso tiene que dar ${d.l[2][2]}.`] };

T.figuras={ q:()=>'¿Cuánto da la última cuenta?',
  gen(c,n){ for (;;){ const [A,B,C]=tomar(Array.from({length:n==='a'?10:9},(_,i)=>i+(n==='c'?4:2)),3), r=n==='a'?A+B+C:n==='b'?A*B+C:A*B-C; if (dosCifras(r)) return { A, B, C, r, f:n==='a'?'s':n==='b'?'m':'r', malos:[A+B+C] }; } },
  draw(els,c,d,x,y,w,h){ const [a,b,z]=c.dib, l=[[[a,'+',a,'+',a],3*d.A],[[a,'+',b,'+',b],d.A+2*d.B],[[b,'+',z],d.B+d.C],[d.f==='s'?[a,'+',b,'+',z]:[a,'×',b,d.f==='m'?'+':'−',z],'?']], a1=(h-15)/4, s=Math.min(a1-7,25);
    l.forEach(([p,t],i)=>{ const py=y+i*(a1+5), cy=py+a1/2; caja(els,x,py,w,a1,i===3?'#fff3b0':PASTEL[i+1],4,i===3?1:.6); const an=p.length*s*.5+Math.ceil(p.length/2)*s*.5+s*1.7; let px=x+(w-an)/2; p.forEach((k,j)=>{ if (j%2){ txt(els,k,px+s*.25,cy+3,24,{b:true}); px+=s*.5; } else { Dw(els,k,px,cy-s/2,s); px+=s; } }); txt(els,'=',px+s*.35,cy+3,24,{b:true}); txt(els,String(t),px+s*1.1,cy+3.2,26,{b:true}); }); },
  sol:(c,d)=>`Los dibujos valen ${d.A}, ${d.B} y ${d.C}. ${d.f==='s'?`${d.A} + ${d.B} + ${d.C}`:`${d.A} × ${d.B} ${d.f==='m'?'+':'−'} ${d.C}`} = ${d.r}.`,
  pistas:(c,d)=>['Empiecen por la primera cuenta: los tres dibujos son iguales.',d.f==='s'?'Con el valor del primer dibujo pueden encontrar el segundo, y después el tercero.':'En la última cuenta, primero se multiplica.'] };

T.vuelto={ q:()=>'¿Cuánto hay que dar de vuelto?',
  gen(c,n){ for (;;){ const pr=c.prod.map(()=>n==='a'?ri(6,24):n==='b'?ri(18,95):ri(35,180)); if (new Set(pr).size<pr.length) continue; const l=tomar(pr.map((_,i)=>i),n==='a'?2:3).map(i=>[i,n==='c'?ri(2,4):n==='b'?ri(1,2):1]), t=suma(l.map(([i,q])=>pr[i]*q)), pago=[50,100,200,300,500,600,1000,1200,1500,2000,2500].find(b=>b>t), r=pago-t; if (dosCifras(r)) return { pr, l, t, pago, r, malos:[r+10,r-10] }; } },
  draw(els,c,d,x,y,w,h){ const cw=(w-8)/3, a=33; c.prod.forEach(([t,,k],i)=>{ const px=x+(i%3)*(cw+4), py=y+Math.floor(i/3)*(a+4); caja(els,px,py,cw,a,PASTEL[(i+1)%8]); if (k) Dw(els,k,px+4,py+(a-21)/2,21); centrado(els,t,px+cw*.7,py+10,cw*.55,13,5.4,{b:true}); txt(els,'$ '+d.pr[i],px+cw*.7,py+26,18,{b:true}); });
    const y2=y+2*a+10, al=18+d.l.length*8; panel(els,x,y2,w,al,'#ffffff',c.compra||'La compra'); d.l.forEach(([i,q],j)=>txt(els,`${q} ${q>1?c.prod[i][1]:c.prod[i][3]||c.prod[i][0].toLowerCase()}`,x+8,y2+18+j*8,15,{a:'left'})); txt(els,'Pagan con',x+w-42,y2+16,14,{}); txt(els,'$ '+d.pago,x+w-42,y2+27,22,{b:true}); cuentas(els,x,y2+al+5,w,h-2*a-10-al-5); },
  sol:(c,d)=>`La compra cuesta ${d.l.map(([i,q])=>q>1?`${q} × ${d.pr[i]}`:d.pr[i]).join(' + ')} = $ ${d.t}. ${d.pago} − ${d.t} = ${d.r}.`,
  pistas:(c,d)=>['Busquen el precio de cada cosa y fíjense cuántas se llevan.',`Sumen todo y réstenselo a $ ${d.pago}.`] };

T.errores={ q:()=>'Sumen los puntos de las cuentas mal hechas',
  gen(c,n){ const hecha=mal=>{ const o=uno(n==='a'?['+','−']:n==='b'?['+','−','×']:['+','−','×','÷']); let a,b,v; if (o==='+'){ a=ri(...(n==='a'?[11,60]:[120,480])); b=ri(...(n==='a'?[11,39]:[115,490])); v=a+b; } else if (o==='−'){ a=ri(...(n==='a'?[40,99]:[300,900])); b=ri(...(n==='a'?[11,38]:[105,290])); v=a-b; } else if (o==='×'){ a=ri(...(n==='c'?[24,95]:[12,49])); b=ri(3,9); v=a*b; } else { b=ri(3,9); v=ri(12,85); a=v*b; } return [`${a} ${o} ${b} =`, mal?v+uno([-10,10,-1,1]):v, v]; };
    const k=n==='a'?2:3, t=n==='a'?6:8, p=puntajes(k,t,3,30); return { l:mez(p.l.map((q,i)=>[...hecha(i<k),q,i<k])), r:p.r, malos:[] }; },
  draw(els,c,d,x,y,w,h){ const cw=(w-5)/2, f=d.l.length/2, a=Math.min(34,(h-(f-1)*5)/f); d.l.forEach(([t,v,,p],i)=>{ const px=x+(i%2)*(cw+5), py=y+Math.floor(i/2)*(a+5); caja(els,px,py,cw,a,i%4===0||i%4===3?'#f6f6f6':'#ffffff',4); caja(els,px+5,py+a/2-3.5,7,7,'#ffffff',1.2); txt(els,`${t} ${v}`,px+17,py+a/2+2,17,{a:'left',b:true,w:cw-42}); txt(els,`${p} puntos`,px+cw-4,py+a-4,11.5,{a:'right'}); }); const u=f*(a+5); cuentas(els,x,y+u,w,h-u); },
  sol:(c,d)=>`Están mal: ${d.l.filter(q=>q[4]).map(q=>`${q[0]} ${q[1]} (es ${q[2]})`).join('; ')}. Puntos: ${d.l.filter(q=>q[4]).map(q=>q[3]).join(' + ')} = ${d.r}.`,
  pistas:(c,d)=>['Repártanse las cuentas y háganlas de nuevo en otra hoja.',`Son ${d.l.filter(q=>q[4]).length} las cuentas que están mal.`] };

const DIR=[[1,0,'este'],[0,1,'norte'],[-1,0,'oeste'],[0,-1,'sur']];
T.mapa={ q:()=>'¿A qué número llegaron?',
  gen(c,n){ const N=n==='a'?6:8, P=n==='a'?4:n==='b'?6:8;
    for (;;){ let a=0,b=0,ult=-1,ok=true; const o=[], cam=[[0,0]], fin=[], vis=new Set(['0,0']);
      for (let i=0;i<P&&ok;i++){ const k=uno([0,1,2,3].filter(q=>ult<0||q%2!==ult%2)), m=ri(1,i?4:3); ult=k; for (let j=0;j<m;j++){ a+=DIR[k][0]; b+=DIR[k][1]; if (a<0||b<0||a>=N||b>=N||vis.has(a+','+b)){ ok=false; break; } vis.add(a+','+b); cam.push([a,b]); } o.push([m,DIR[k][2]]); fin.push([a,b]); }
      if (!ok||a<N-2||b<1||!o.some(q=>q[1]==='oeste'||q[1]==='sur')) continue;
      const libres=[]; for (let i=0;i<N;i++) for (let j=0;j<N;j++) if (!vis.has(i+','+j)) libres.push(i+','+j); const obs=tomar(libres,n==='a'?3:5), nums=mez(Array.from({length:90},(_,i)=>i+10)), M={}; let k=0; for (let i=0;i<N;i++) for (let j=0;j<N;j++){ const q=i+','+j; if (q!=='0,0' && !obs.includes(q)) M[q]=nums[k++]; }
      const u=fin[P-2].join(','); return { N, o, cam, fin, obs, M, r:M[a+','+b], malos:[M[u],M[(a+1)+','+b],M[a+','+(b+1)],M[a+','+(b-1)]] }; } },
  draw(els,c,d,x,y,w,h){ const N=d.N, ow=51, g=Math.min((w-ow-13)/N,(h-14)/N), gx=x+8, zona=c.z||['',''], lim=Math.round(N*.7);
    for (let i=0;i<N;i++) for (let j=0;j<N;j++){ const k=i+','+j, px=gx+i*g, py=y+(N-1-j)*g; els.push({t:'rect',x:px,y:py,w:g,h:g,r:0,stroke:'#111',lw:.35,fill:col(i>=lim?c.col[1]:c.col[0])});
      if (d.obs.includes(k)){ els.push({t:'rect',x:px+1,y:py+1,w:g-2,h:g-2,r:2,stroke:'#c62828',lw:.8,fill:col('#ffd9d2')}); Dw(els,c.obs,px+2,py+2,g-4); } else if (k==='0,0'){ caja(els,px+1,py+1,g-2,g-2,'#fff3b0',2,.8); txt(els,'Salida',px+g/2,py+g/2+1.4,11,{b:true,w:g-3}); } else txt(els,String(d.M[k]),px+g/2,py+g/2+1.8,13.5,{}); }
    for (let i=0;i<N;i++){ txt(els,'ABCDEFGH'[i],gx+i*g+g/2,y+N*g+5.5,13,{b:true}); txt(els,String(N-i),x+3,y+i*g+g/2+1.8,13,{b:true}); } if (zona[0]) txt(els,zona[0],gx+lim*g/2,y+N*g+12,13,{b:true}); if (zona[1]) txt(els,zona[1],gx+(lim+N)*g/2,y+N*g+12,13,{b:true});
    const ox=x+w-ow, oh=N*g; panel(els,ox,y,ow,oh,'#ffffff','Órdenes'); const P=d.o.length, pa=(oh-47)/P; d.o.forEach(([m,t],i)=>{ const py=y+15.5+i*pa; redondo(els,ox+8,py,3.6,i+1,PASTEL[3],12); txt(els,`${m} al ${t}`,ox+14.5,py+1.6,13.5,{a:'left',b:true,w:ow-17}); });
    const cx=ox+ow/2, cy=y+oh-17, b=8; linea(els,cx-b,cy,cx+b,cy,.7,'#111'); linea(els,cx,cy-b,cx,cy+b,.7,'#111'); [['N',0,-b-1.5],['S',0,b+4.6],['E',b+3.5,1.6],['O',-b-3.5,1.6]].forEach(([t,i,j])=>txt(els,t,cx+i,cy+j,12,{b:true}));
    const q=y+N*g+17, H=y+h-q; if (H>16){ panel(els,x,q,w,H,'#ffffff','Para pensar en equipo: '+c.p); for (let i=q+18;i<q+H-2.5;i+=9) linea(els,x+5,i,x+w-5,i,.3,'#777'); } },
  sol:(c,d)=>{ const [a,b]=d.fin[d.fin.length-1]; return `El camino termina en el casillero ${'ABCDEFGH'[a]}${b+1}.`; },
  pistas:(c,d)=>{ const [a,b]=d.fin[2]; return ['El este queda a la derecha y el norte, arriba. Marquen el camino con lápiz.',`Después de la tercera orden tienen que estar en el casillero ${'ABCDEFGH'[a]}${b+1}.`]; } };

T.vf={ q:()=>'¿Cuántos puntos suman las verdaderas?',
  gen(c,n){ const fr=c.f.filter(q=>n!=='a'||q[2]!==2), v=fr.filter(q=>q[1]).length, p=puntajes(v,fr.length,4,n==='a'?30:32); let i=0,j=v; const l=mez(fr.map(q=>[q[0],q[1],p.l[q[1]?i++:j++]])), uf=l.find(q=>!q[1]); return { l, t:n==='a'?c.txt.slice(0,1):c.txt, r:p.r, malos:[p.r+uf[2]] }; },
  draw(els,c,d,x,y,w,h){ const ls=d.t.map(t=>wrapText(t,13.5,w-12).length), al=14+suma(ls)*5.95+ls.length*3; panel(els,x,y,w,al,'#fffaf0','Lean con atención'); let a=y+16.5; d.t.forEach(t=>{ a+=parrafo(els,t,x+6,a,w-12,13.5)+3; });
    const y2=y+al+5; txt(els,'Marquen las frases verdaderas y sumen sus puntos.',x,y2+4,14,{a:'left',b:true,w}); const fh=Math.min(20,(h-al-14)/d.l.length); d.l.forEach(([t,,p],i)=>{ const py=y2+9+i*fh; caja(els,x,py,w,fh-2,i%2?'#ffffff':'#f6f6f6',3,.45); caja(els,x+4,py+(fh-2)/2-3.3,6.6,6.6,'#ffffff',1.2); izquierda(els,t,x+15,py+(fh-2)/2,w-24-measure(`${p} puntos`,13,true),13); txt(els,`${p} puntos`,x+w-4,py+(fh-2)/2+1.7,13,{a:'right',b:true}); }); },
  sol:(c,d)=>`Son verdaderas la ${d.l.map((q,i)=>q[1]?i+1:0).filter(Boolean).join(', la ').replace(/, la (\d+)$/,' y la $1')}: ${d.l.filter(q=>q[1]).map(q=>q[2]).join(' + ')} = ${d.r}.`,
  pistas:(c,d)=>['Vuelvan al texto y subrayen dónde habla de cada frase.',`Las frases verdaderas son ${d.l.filter(q=>q[1]).length}.`] };

T.orden={ q:(c,d)=>d.tres?'Sumen los números de la 1.ª, la 3.ª y la última':'Sumen los números de la primera y la última',
  gen(c,n){ const k=n==='a'?4:c.e.length, e=c.e.slice(0,k), tres=n!=='a', cl=tres?[0,2,k-1]:[0,k-1]; for (;;){ const p=tomar(Array.from({length:36},(_,i)=>i+5),k), r=suma(cl.map(i=>p[i])); if (dosCifras(r)) return { l:mez(e.map((t,i)=>[t,p[i],i+1])), tres, r, malos:[] }; } },
  draw(els,c,d,x,y,w,h){ const fh=Math.min(33,h/d.l.length); txt(els,'Orden',x+11,y+1,11.5,{b:true}); y+=3; h-=3; d.l.forEach(([t,p],i)=>{ const a=Math.min(fh,h/d.l.length), py=y+i*a; caja(els,x,py,w,a-4,PASTEL[(i+1)%8],4); caja(els,x+5,py+(a-4)/2-6.5,13,13,'#ffffff',2,.9); izquierda(els,t,x+24,py+(a-4)/2,w-52,14); redondo(els,x+w-14,py+(a-4)/2,8,p,'#ffffff',16); }); },
  sol:(c,d)=>{ const o=[...d.l].sort((a,b)=>a[2]-b[2]), k=d.tres?[o[0],o[2],o[o.length-1]]:[o[0],o[o.length-1]]; return `En orden, los números de las tarjetas son ${o.map(q=>q[1]).join(', ')}. ${k.map(q=>q[1]).join(' + ')} = ${d.r}.`; },
  pistas:(c,d)=>[c.pista,`La primera tarjeta es la que tiene el ${d.l.find(q=>q[2]===1)[1]}.`] };

T.sospechosos={ q:()=>'¿Qué número tiene?',
  gen(c,n){ const N=n==='a'?6:8; for (;;){ const nums=tomar(Array.from({length:88},(_,i)=>i+11),N), l=c.n.slice(0,N).map((nom,i)=>({ nom, v:c.at.map(a=>ri(0,a.length-1)), num:nums[i] })); if (new Set(l.map(q=>q.v.join())).size<N-(n==='a'?0:2)) continue;
      const ob=uno(l), cl=[]; c.at.forEach((a,i)=>{ const neg=Math.random()<.5, o=neg?uno(a.map((_,j)=>j).filter(j=>j!==ob.v[i])):ob.v[i]; cl.push([a[o][neg?2:1],q=>(q.v[i]===o)!==neg]); });
      if (n!=='a'){ const m=uno([20,30,40,50,60,70,80].filter(k=>k!==ob.num)); cl.push(uno([[`El número de su tarjeta es ${ob.num%2?'impar':'par'}.`,q=>q.num%2===ob.num%2],[`El número de su tarjeta es ${ob.num>m?'mayor':'menor'} que ${m}.`,q=>(q.num>m)===(ob.num>m)]])); }
      const q=l.filter(z=>cl.every(k=>k[1](z))); if (q.length!==1 || cl.some((_,i)=>l.filter(z=>cl.every((k,j)=>j===i||k[1](z))).length<2)) continue;   // todas las pistas hacen falta
      return { l, cl:mez(cl.map(k=>k[0])), r:ob.num, nom:ob.nom, malos:l.filter(z=>z!==ob&&cl.filter(k=>k[1](z)).length>=cl.length-1).map(z=>z.num) }; } },
  draw(els,c,d,x,y,w,h){ const al=13+d.cl.length*8; panel(els,x,y,w,al,'#cfe8ff',c.cl||'Las pistas'); d.cl.forEach((t,i)=>{ redondo(els,x+9,y+15.5+i*8,3.2,i+1,'#ffffff',11); txt(els,t,x+15,y+17+i*8,14,{a:'left',w:w-20}); });
    const N=d.l.length, cs=N===6?3:4, cw=(w-(cs-1)*4)/cs, a=Math.min(70,(h-al-9)/2), y2=y+al+5+Math.max(0,(h-al-9-2*a)/3); d.l.forEach((q,i)=>{ const px=x+(i%cs)*(cw+4), py=y2+Math.floor(i/cs)*(a+4); caja(els,px,py,cw,a,PASTEL[i%8],4); txt(els,q.nom,px+cw/2,py+9,14,{b:true,w:cw-4}); const e=(a-32)/3; q.v.forEach((v,k)=>centrado(els,c.at[k][v][0],px+cw/2,py+14+e*(k+.5)+1.5,cw-4,12,4.8)); redondo(els,px+cw/2,py+a-10,7.5,q.num,'#ffffff',15); }); },
  sol:(c,d)=>`Es ${d.nom}, con el número ${d.r}.`,
  pistas:(c,d)=>['Lean una pista por vez y tachen las tarjetas que no la cumplen.',`No es ${d.l.filter(q=>q.num!==d.r).slice(0,2).map(q=>q.nom).join(' ni ')}.`] };

T.parejas={ q:()=>'Sumen los números que sobran',
  gen(c,n){ const k=n==='a'?4:c.p.length, p=puntajes(2,k+2,6,48), P=c.p.slice(0,k); return { iz:mez(P.map(q=>q[0])), de:mez([...c.x.map((t,i)=>[t,p.l[i],'']),...P.map((q,i)=>[q[1],p.l[i+2],q[0]])]), r:p.r, malos:[] }; },
  draw(els,c,d,x,y,w,h){ const iw=w*.3, dw=w*.55, a=Math.min(38,h/d.iz.length), b=h/d.de.length; d.iz.forEach((t,i)=>{ const py=y+(h-a*d.iz.length)/2+i*a; caja(els,x,py,iw,a-5,PASTEL[(i+1)%8],4); centrado(els,t,x+iw/2,py+(a-5)/2+1.8,iw-5,14.5,6,{b:true}); caja(els,x+iw+2,py+(a-5)/2-1.2,2.4,2.4,'#111111',1.2); });
    d.de.forEach(([t,p],i)=>{ const py=y+i*b, px=x+w-dw; caja(els,px,py,dw,b-4,'#ffffff',4); caja(els,px-4.4,py+(b-4)/2-1.2,2.4,2.4,'#111111',1.2); izquierda(els,t,px+5,py+(b-4)/2,dw-25,12.5); redondo(els,px+dw-11,py+(b-4)/2,Math.min(7.5,(b-6)/2),p,'#fff3b0',14); }); },
  sol:(c,d)=>`${d.de.filter(q=>q[2]).map(q=>`${q[2]}: ${q[1]}`).join('; ')}. Sobran ${d.de.filter(q=>!q[2]).map(q=>q[1]).join(' + ')} = ${d.r}.`,
  pistas:(c,d)=>['Empiecen por las que saben y únanlas con una línea.',`«${d.iz[0]}» va con el ${d.de.find(q=>q[2]===d.iz[0])[1]}.`] };

T.intrusos={ q:()=>'Sumen los números de los intrusos',
  gen(c,n){ const k=n==='a'?2:c.no.length, t=n==='a'?9:12, p=puntajes(k,t,3,28), no=tomar(c.no,k); return { l:mez([...no,...tomar(c.si,t-k)].map((q,i)=>[q,p.l[i],i<k])), k, r:p.r, malos:[] }; },
  draw(els,c,d,x,y,w,h){ caja(els,x,y,w,15,'#cfe8ff',4); txt(els,`Busquen ${d.k} intrusos: ${c.cat}`,x+w/2,y+9.6,14.5,{b:true,w:w-8}); const f=d.l.length/3, cw=(w-8)/3, a=Math.min(42,(h-20-(f-1)*4)/f); d.l.forEach(([t,p],i)=>{ const px=x+(i%3)*(cw+4), py=y+20+Math.floor(i/3)*(a+4); caja(els,px,py,cw,a,PASTEL[(i*3+1)%8],4); centrado(els,t,px+cw/2,py+a*.36+1,cw-5,14.5,6,{b:true}); redondo(els,px+cw/2,py+a-9,6.5,p,'#ffffff',14); }); },
  sol:(c,d)=>`No van: ${d.l.filter(q=>q[2]).map(q=>`${q[0]} (${q[1]})`).join(', ')}. En total, ${d.r}.`,
  pistas:(c,d)=>['Marquen primero las tarjetas que seguro van. Miren las que quedan.',`Uno de los intrusos es «${d.l.find(q=>q[2])[0]}».`] };

T.hueco={ q:()=>'Sumen los números de las palabras que sobran',
  gen(c){ const k=c.w.length, p=puntajes(2,k+2,6,48); return { b:mez([...c.x.map((t,i)=>[t,p.l[i],0]),...c.w.map((t,i)=>[t,p.l[i+2],i+1])]), r:p.r, malos:[] }; },
  draw(els,c,d,x,y,w,h){ const n=d.b.length, cs=n>6?4:3, f=Math.ceil(n/cs), ab=11+f*18+2; panel(els,x,y,w,ab,'#cfe8ff','Las palabras'); const cw=(w-10)/cs; d.b.forEach(([t,p],i)=>{ const px=x+5+(i%cs)*cw, py=y+12+Math.floor(i/cs)*18; caja(els,px+1,py,cw-2,15.5,'#ffffff',3); txt(els,t,px+(cw-14)/2,py+9.6,14,{b:true,w:cw-17}); redondo(els,px+cw-9.5,py+7.75,5.6,p,'#fff3b0',12.5); });
    let i=0; const t=c.txt.replace(/__/g,()=>`(${++i})______________`), s=17, l=t.split('\n').map(q=>wrapText(q,s,w-16)), L=suma(l.map(q=>q.length)), y2=y+ab+5, H=h-ab-5, al=Math.min(14,(H-16-(l.length-1)*4)/L); panel(els,x,y2,w,H,'#fffaf0'); let a=y2+(H-L*al-(l.length-1)*4)/2+al*.65; l.forEach(q=>{ q.forEach(z=>{ txt(els,z,x+8,a,s,{a:'left',w:w-14}); a+=al; }); a+=4; }); },
  sol:(c,d)=>`En orden van: ${c.w.join(', ')}. Sobran ${d.b.filter(q=>!q[2]).map(q=>`${q[0]} (${q[1]})`).join(' y ')}: ${d.r}.`,
  pistas:(c,d)=>['Lean el texto entero antes de completar. Después prueben cada palabra en voz alta.',`En el primer espacio va «${c.w[0]}».`] };

const ABC=[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
T.clave={ q:()=>'¿Qué código dice el mensaje?',
  gen(c,n,r){ const v=mez(ABC.map((_,i)=>i+1)), m=`${n==='a'?'':c.m+' '}CODIGO ${enPalabras(r)}`; return { k:Object.fromEntries(ABC.map((l,i)=>[l,v[i]])), m, r, malos:[] }; },
  draw(els,c,d,x,y,w,h){ panel(els,x,y,w,58,'#cfe8ff','La llave'); const p=(w-10)/9; ABC.forEach((l,i)=>{ const px=x+5+(i%9)*p, py=y+13+Math.floor(i/9)*14; caja(els,px+.8,py,p-1.6,12.5,'#ffffff',2,.45); txt(els,l,px+p*.3,py+8.5,15,{b:true}); txt(els,String(d.k[l]),px+p*.7,py+8.3,13,{c:'#1d5fbf'}); });
    const s=12.4, filas=[[]]; let u=0; d.m.split(' ').forEach(q=>{ const a=q.length*s; if (u && u+a>w-2){ filas.push([]); u=0; } filas[filas.length-1].push(q); u+=a+s*.7; }); const hf=Math.min(30,(h-63)/filas.length); filas.forEach((f,i)=>{ let px=x+1; f.forEach(q=>{ [...q].forEach(l=>{ const py=y+64+i*hf; caja(els,px,py,s-1,12,'#ffffff',1.5); txt(els,String(d.k[l]),px+(s-1)/2,py+17.4,13,{b:true}); px+=s; }); px+=s*.7; }); }); },
  sol:(c,d)=>`«${d.m[0]+d.m.slice(1).toLowerCase()}».`,
  pistas:(c,d)=>[`Repártanse las palabras. El número ${d.k.C} es la letra C.`,'Después de «código» viene un número escrito con letras.'] };

/* ---------- Armar un juego entero ---------- */
const LETRAS=[...'ASLTNIDCPBGR'];
function armar(H,cuantos,nivel,nombre){
  const D=H.d.slice(0,cuantos), pal=H.pal[cuantos-3], usados=new Set(), ds=D.map(c=>{ for (;;){ const d=c.k==='clave'?T.clave.gen(c,nivel,(()=>{ let r; do r=ri(21,99); while(usados.has(r)); return r; })()):T[c.k].gen(c,nivel); if (dosCifras(d.r) && !usados.has(d.r)){ usados.add(d.r); return d; } } });
  const falsos=[]; const probar=n=>{ if (falsos.length<3 && dosCifras(n) && !usados.has(n)){ usados.add(n); falsos.push(n); } }; ds.slice(0,-1).forEach(d=>probar((d.malos||[]).find(n=>dosCifras(n)&&!usados.has(n)))); while (falsos.length<3) probar(ri(11,98));
  const tabla=ds.map((d,i)=>[d.r,pal[i]]), otras=mez(LETRAS.filter(l=>!pal.includes(l))); falsos.forEach(n=>tabla.push([n,otras.pop()])); while (tabla.length<8){ const n=ri(11,98); if (!usados.has(n)){ usados.add(n); tabla.push([n,otras.pop()]); } }
  const sobres=[...ds.slice(0,-1).map(d=>d.r),...falsos];
  return { ds, pal, falsos, tabla:tabla.sort((a,b)=>a[0]-b[0]), sobres:mez(sobres), nivel, nombre };
}

/* ---------- Las hojas que no son desafíos ---------- */
const COLD=[0,1,3,4,6], NIV={ a:'2.º y 3.º', b:'4.º', c:'5.º y 6.º' }, CANT=['','','','tres','cuatro','cinco'];
function arte(els,H,x,y,w,h){ if (H.bandera){ const q=Math.min(90,w,h/.345); bandera(els,x+(w-q)/2,y+(h-q*.345)/2,q,q*.345); return; } const n=H.dib.length, s=Math.min(h,32), g=12; H.dib.forEach((k,i)=>Dw(els,k,x+(w-n*s-(n-1)*g)/2+i*(s+g),y+(h-s)/2,s)); }
const HOJA={
 guia(els,H,J,x,y,w,h){ let z=1, l; do { l=[]; if (this.guiaA(l,H,J,0,0,w/z,h/z)) break; z-=.03; } while (z>.55); l.forEach(e=>{ const o=scaleEl(e,z); if (o.t==='line'){ o.x1+=x; o.x2+=x; o.y1+=y; o.y2+=y; } else { o.x+=x; o.y+=y; } els.push(o); }); },
 guiaA(els,H,J,x,y,w,h){ const f=y+h, n=J.ds.length; y+=cabeza(els,x,y,w,'Solo para quien da la clase',`Cómo prepararlo · ${NIV[J.nivel]}`,'#fff3b0');
   const c=(w-5)/2, a1=18+(n+1)*7.6; const pasos=['Imprimí este juego para cada equipo (de 3 a 5 integrantes) y apartá esta hoja.',`Recortá las etiquetas y pegalas en ${n+3} sobres.`,'Poné cada hoja en su sobre, como dice al lado.','Quedate con las pistas y con la hoja del candado.'], alto=Math.max(a1,15+suma(pasos.map(t=>wrapText(t,12,c-18).length*5.28+3))); panel(els,x,y,c,alto,'#ffffff','Antes de jugar'); let a=y+15; pasos.forEach((t,i)=>{ redondo(els,x+8,a,3,i+1,'#fff3b0',11); a+=parrafo(els,t,x+14,a+1.3,c-18,12)+3; });
   panel(els,x+c+5,y,c,alto,'#ffffff','Qué va en cada sobre'); a=y+16.5; [['Inicio','Carta, hoja del equipo, desafío 1'],...J.ds.slice(0,-1).map((d,i)=>[String(d.r),`Desafío ${i+2}`]),[[...J.falsos].sort((p,q)=>p-q).join(', '),'Un aviso «¡Casi!» en cada uno']].forEach(([k,t])=>{ txt(els,k,x+c+10,a,12.5,{a:'left',b:true,w:24}); txt(els,t,x+c+36,a,12,{a:'left',w:c-35}); a+=7.6; }); y+=alto+5;
   const sol=J.ds.map((d,i)=>{ const l=wrapText(T[H.d[i].k].sol(H.d[i],d),11.5,w-50); return l; }), ar=13+suma(sol.map(l=>l.length*5+3.4))+9; panel(els,x,y,w,ar,'#dff3d8','Respuestas'); txt(els,'Número',x+w-28,y+8.5,11,{w:17}); txt(els,'Letra',x+w-10,y+8.5,11,{w:13}); a=y+16.5; sol.forEach((l,i)=>{ redondo(els,x+8,a-1.4,3,i+1,PASTEL[COLD[i]],11); l.forEach((t,k)=>txt(els,t,x+14,a+k*5,11.5,{a:'left',w:w-50})); txt(els,String(J.ds[i].r),x+w-27,a,14,{b:true}); txt(els,J.pal[i],x+w-10,a,14,{b:true}); a+=l.length*5+3.4; }); txt(els,`La palabra del candado es ${J.pal}.`,x+5,a+.6,13,{a:'left',b:true}); y+=ar+5;
   const cierre=`${H.charla} El tiempo sugerido es de unos ${n*10} minutos, más 10 para conversar. También se puede jugar sin reloj.`, hc=14+wrapText(cierre,12.5,w-10).length*5.5+2, hr=f-y-hc-5; let s=13; while (s>10 && [H.real,H.inv].some(q=>15+wrapText(q,s,c-10).length*s*.44>hr-1)) s-=.5; [[H.rt||'Pasó de verdad',H.real,'#cfe8ff'],['Es invento del juego',H.inv,'#ffd9e6']].forEach(([t,q,cc],i)=>{ const px=x+i*(c+5); panel(els,px,y,c,hr,cc,t,13); parrafo(els,q,px+5,y+15.5,c-10,s); }); y+=hr+5; panel(els,x,y,w,hc,'#ffffff','Para conversar al cerrar',13); parrafo(els,cierre,x+5,y+15.5,w-10,12.5); return hr>20 && [H.real,H.inv].every(q=>15+wrapText(q,s,c-10).length*s*.44<=hr-1); },
 carta(els,H,J,x,y,w,h){ y+=cabeza(els,x,y,w,'Sobre de inicio','La misión','#fff3b0'); const a2=59, A=h-15-a2-5; panel(els,x,y,w,A,'#fffaf0'); let a=y+13; txt(els,H.lugar,x+8,a,13,{a:'left',c:'#555'}); a+=12.5; txt(els,H.saludo||'¡Equipo, los necesitamos!',x+8,a,18,{a:'left',b:true,w:w-16}); a+=11.5;
   let s=16.5; const alto=q=>suma(H.carta.map(t=>wrapText(t,q,w-16).length*q*.44+6)); while (s>12 && a-y+alto(s)+26>A) s-=.5; H.carta.forEach(t=>{ a+=parrafo(els,t,x+8,a,w-16,s)+6; }); const r=y+A-a; arte(els,H,x+8,a-1,w-16,Math.max(18,r-5)); y+=A+5;
   panel(els,x,y,w,a2,'#cfe8ff','Cómo se juega'); a=y+17; ['Resuelvan el desafío. El resultado es siempre un número.','Busquen ese número en la hoja del equipo y anoten su letra.','Abran el sobre que tenga el mismo número.',`Con las ${CANT[J.ds.length]} letras, en orden, se abre el candado.`].forEach((t,i)=>{ redondo(els,x+10,a-1.4,3.6,i+1,'#ffffff',12); txt(els,t,x+17,a,13.5,{a:'left',w:w-22}); a+=10.6; }); },
 desafio(els,H,J,x,y,w,h,i){ const c=H.d[i], d=J.ds[i], t=T[c.k], f=y+h, fin=i===J.ds.length-1; y+=cabeza(els,x,y,w,`Desafío ${i+1}`,c.t,PASTEL[COLD[i]]); y+=parrafo(els,t.intro?t.intro(c,d):c.i,x,y+3,w,14)+3.5; const P=26; t.draw(els,c,d,x,y,w,f-P-5-y);
   panel(els,x,f-P,w,P,'#fff3b0'); txt(els,c.q||t.q(c,d),x+6,f-P+11,15.5,{a:'left',b:true,w:w-50}); txt(els,fin?'Busquen este número en la hoja del equipo: es la última letra.':'Anoten su letra y abran el sobre que tiene este número.',x+6,f-P+19,12.5,{a:'left',w:w-50}); caja(els,x+w-39,f-P+3.5,33,P-7,'#ffffff',3,.9); },
 equipo(els,H,J,x,y,w,h){ const f=y+h, n=J.ds.length; y+=cabeza(els,x,y,w,'Hoja del equipo','Anoten acá todo lo que descubran','#dff3d8'); txt(els,'Nombre del equipo:',x,y+5,14,{a:'left',b:true}); linea(els,x+measure('Nombre del equipo:',14,true)+3,y+6,x+w,y+6,.4,'#555'); y+=13;
   panel(els,x,y,w,50,'#ffffff','Quién hace cada cosa'); const c=(w-10)/2; ['Lee en voz alta','Anota las respuestas','Revisa las cuentas','Cuida el tiempo y pide ayuda'].forEach((t,i)=>{ const px=x+5+(i%2)*c, py=y+19+Math.floor(i/2)*18; txt(els,t,px,py,12.5,{a:'left'}); linea(els,px,py+9,px+c-6,py+9,.3,'#777'); }); y+=56;
   panel(els,x,y,w,36,'#cfe8ff','Cada número tiene su letra'); const p=(w-10)/J.tabla.length; J.tabla.forEach(([k,l],i)=>{ const px=x+5+i*p; caja(els,px+1,y+13,p-2,19,'#ffffff',2,.5); txt(els,String(k),px+p/2,y+20,13,{}); txt(els,l,px+p/2,y+29,18,{b:true}); }); y+=42;
   const A=f-y, g=4, cw=(w-(n-1)*g)/n, a=A*.47; J.ds.forEach((d,i)=>{ const px=x+i*(cw+g); panel(els,px,y,cw,a,PASTEL[COLD[i]]); redondo(els,px+cw/2,y+8.5,5,i+1,'#ffffff',14); let st=10.5; while (st>6.5 && (L=>L.length>2 || L.some(q=>measure(q,st,true)>cw-3))(wrapText(H.d[i].t,st,(cw-4)*.95))) st-=.25; centrado(els,H.d[i].t,px+cw/2,y+20,(cw-4)*.95,st,4.3,{b:true,w:cw-3}); txt(els,'Número',px+cw/2,y+29.5,11.5,{}); caja(els,px+Math.max(4,(cw-36)/2),y+31.5,Math.min(36,cw-8),a-35,'#ffffff',2); });
   const q=y+a+5, hh=f-q; panel(els,x,q,w,hh,'#fff3b0'); txt(els,'La palabra del candado',x+w/2,q+10,16,{b:true}); const s=Math.min(hh-25,26), gx=x+(w-n*s-(n-1)*4)/2; for (let i=0;i<n;i++){ caja(els,gx+i*(s+4),q+15,s,s,'#ffffff',3,1); txt(els,'Letra '+(i+1),gx+i*(s+4)+s/2,q+15+s+5.5,11.5,{}); } },
 sobres(els,H,J,x,y,w,h){ const f=y+h, n=J.ds.length; y+=cabeza(els,x,y,w,'Para recortar','Etiquetas, avisos y pistas','#ffe3c2'); const c=w/4, a=29, l=['Inicio',...J.sobres]; for (let i=0;i<8;i++){ const px=x+(i%4)*c, py=y+Math.floor(i/4)*a; corte(els,px,py,c,a); if (i<l.length){ txt(els,'Sobre',px+c/2,py+8.5,12.5,{}); txt(els,String(l[i]),px+c/2,py+21,i?30:20,{b:true}); } else Dw(els,H.dib[(i-l.length)%H.dib.length],px+c/2-9,py+5.5,18); } y+=2*a+5;
   const t3=w/3, aviso='Este no es el sobre. Vuelvan al desafío anterior y revisen el último paso.'; let sa=12.5; while (sa>10 && wrapText(aviso,sa,t3-8).length>5) sa-=.25; const la=wrapText(aviso,sa,t3-8), ia=sa*.42, b=Math.max(35,15.5+la.length*ia+2); for (let i=0;i<3;i++){ const px=x+i*t3; corte(els,px,y,t3,b); txt(els,'¡Casi!',px+t3/2,y+10,17,{b:true}); la.forEach((q,k)=>txt(els,q,px+t3/2,y+17.5+(b-35>0?0:Math.max(0,(b-17.5-la.length*ia)/2))+k*ia,sa,{w:t3-4})); } y+=b+5;
   txt(els,'Pistas: el equipo pide una cuando se tranca',x,y+4,14,{a:'left',b:true}); y+=7.5; const A=(f-y)/n; J.ds.forEach((d,i)=>T[H.d[i].k].pistas(H.d[i],d).forEach((t,j)=>{ const px=x+j*w/2, py=y+i*A; let s=11.8; while (s>8.5 && (wrapText(t,s,w/2-20).length+1)*s*.407>A-3) s-=.2; const L=wrapText(t,s,w/2-20), al=s*.407, top=py+(A-(L.length+1)*al)/2+3.6; corte(els,px,py,w/2,A); redondo(els,px+8,py+A/2,4.4,i+1,PASTEL[COLD[i]],13); txt(els,`Desafío ${i+1} · Pista ${j+1}`,px+16,top,11,{a:'left',b:true}); L.forEach((q,k)=>txt(els,q,px+16,top+(k+1)*al,s,{a:'left'})); })); },
 final(els,H,J,x,y,w,h){ const f=y+h, n=J.pal.length; caja(els,x,y,w,h,'#fffaf0',6,1); els.push({t:'rect',x:x+4,y:y+4,w:w-8,h:h-8,r:4,stroke:'#0b61b4',lw:.8}); txt(els,'¡Candado abierto!',x+w/2,y+25,32,{b:true}); const s=21, gx=x+(w-n*s-(n-1)*4)/2; [...J.pal].forEach((l,i)=>{ caja(els,gx+i*(s+4),y+35,s,s,PASTEL[COLD[i]],3,1); txt(els,l,gx+i*(s+4)+s/2,y+50,30,{b:true}); });
   let a=y+70; wrapText(H.fin,15,w-30).forEach(l=>{ txt(els,l,x+w/2,a,15,{}); a+=6.8; }); arte(els,H,x+10,a,w-20,38); a+=52; txt(els,'El equipo',x+w/2,a,15,{}); linea(els,x+35,a+13,x+w-35,a+13,.5,'#111'); a+=23; txt(els,`completó la misión «${H.nombre}»`,x+w/2,a,16,{b:true,w:w-24}); a+=6; wrapText('con ingenio, lectura atenta y trabajo en equipo.',14,w-40).forEach(l=>{ a+=6.4; txt(els,l,x+w/2,a,14,{}); }); ['Fecha','Firma'].forEach((t,i)=>{ const px=x+18+i*(w/2-4); linea(els,px,f-19,px+w/2-30,f-19,.4,'#111'); txt(els,t,px+(w/2-30)/2,f-12,12.5,{}); }); },
};

const nivelDe=v=>v!=='auto' ? v : OPT.grado ? (OPT.grado<=3?'a':OPT.grado===4?'b':'c') : 'b';
APOYOS.ESCAPE=[];   // [tema, id]: los usa registrar() para armar la sección
APOYOS.escape={ T, armar, historias:{},
  sala(tema,id,H){ APOYOS.ESCAPE.push([tema,id]); this.historias[id]=H;
    def(id,{ name:H.nombre, desc:H.desc, noKey:true, limpia:true, sinConsigna:true, minimo:[180,240],
      cantidad:{ label:'Juegos distintos', options:[1,2,3,4,5,6], def:1 },
      groups:[uni('nivel','Dificultad',[['auto','Según el grado elegido'],['a','2.º y 3.º'],['b','4.º'],['c','5.º y 6.º']]), uni('des','Cantidad de desafíos',[['3','Tres'],['4','Cuatro'],['5','Cinco']],'4')],
      nota:`La primera hoja es solo para vos: trae las respuestas y cómo preparar los sobres. Imprimí un juego por equipo. Si pedís más de un juego distinto, cada equipo tiene sus propios números y no se pueden copiar. Cada vez que cambiás algo se sortean números nuevos, así que descargá todo junto.${H.aviso?' '+H.aviso:''}`,
      hojas:(sel,n)=>Array.from({length:n},(_,g)=>{ const k=Number(sel.des)||4, J=armar(H,k,nivelDe(sel.nivel||'auto'),n>1?`Juego ${'ABCDEF'[g]}`:''); return ['guia','carta','equipo',...J.ds.map((_,i)=>i),'sobres','final'].map(m=>({ m, J })); }).flat(),
      draw(els,d,x,y,w,h){ rotulo=d.J.nombre?measure(d.J.nombre,11,true)+11:0; if (typeof d.m==='number') HOJA.desafio(els,H,d.J,x,y,w,h,d.m); else HOJA[d.m](els,H,d.J,x,y,w,h); if (d.J.nombre) { const m=measure(d.J.nombre,11,true)+8; if (d.m==='final') txt(els,d.J.nombre,x+w-9,y+11,11,{a:'right',b:true}); else { caja(els,x+w-m,y+.5,m,8,'#ffffff',4); txt(els,d.J.nombre,x+w-m/2,y+5.8,11,{b:true}); } } } }); } };
})();
