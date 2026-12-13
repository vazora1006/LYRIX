/* Más plantillas, fondos sin cortes y transiciones */
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Monoton&family=Cormorant+Garamond:ital,wght@1,700&family=Shadows+Into+Light&display=swap">');
const level=t=>{if(analyser&&(!audio.paused||recording)){analyser.getByteFrequencyData(freq);return freq.slice(0,8).reduce((a,b)=>a+b)/2040}return Math.pow(Math.abs(Math.sin(t*Math.PI*2)),6)*.6};
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
const mod=(a,n)=>(a%n+n)%n;
function fx(name,t,W,H,u,ac){const each=(n,f)=>{for(let i=0;i<n;i++)f(i,rnd(i),rnd(i+31))};ctx.save();
if(name==='rain'){ctx.strokeStyle='#b9d4ff66';ctx.lineWidth=2;each(140,(i,a,b)=>{const y=mod(b*H+t*H*(.8+a*.4),H),x=a*W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-u*.008,y+u*.045);ctx.stroke()})}
if(name==='snow')each(120,(i,a,b)=>dot(a*W+Math.sin(t+i)*u*.02,mod(b*H+t*u*(.03+a*.05),H),u*(.002+b*.004),'#ffffffbb'));
if(name==='stars'){each(130,(i,a,b)=>dot(a*W,b*H,1+rnd(i+5)*2,`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(t+i))})`));const q=mod(t,5)/1.2;if(q<1)R(W*(.1+q*.6),H*(.1+q*.3),u*.08,3,'#fff')}
if(name==='bubbles')each(35,(i,a,b)=>dot(a*W+Math.sin(t*.8+i)*u*.03,H-mod(b*H+t*u*(.04+a*.06),H),u*(.006+b*.025),'#ffffff1c'));
if(name==='fireflies'){ctx.shadowColor='#ffe98a';ctx.shadowBlur=18;each(45,(i,a,b)=>dot(a*W+Math.sin(t*.5+i*2)*u*.06,b*H+Math.cos(t*.4+i)*u*.05,u*.004,`rgba(255,233,138,${.4+.5*Math.sin(t*2+i)})`))}
if(name==='confetti')each(100,(i,a,b)=>{ctx.save();ctx.translate(a*W,mod(b*H+t*H*(.15+a*.2),H));ctx.rotate(t*3+i);R(0,0,u*.012,u*.006,`hsl(${i*47%360} 90% 65%)`);ctx.restore()});
if(name==='rays'){ctx.translate(W/2,H/2);ctx.rotate(t*.15);ctx.globalAlpha=.07+level(t)*.18;ctx.fillStyle=ac;for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,-u*.09);ctx.lineTo(W,u*.09);ctx.fill()}}
ctx.restore()}
// Movimientos continuos (ida y vuelta, nunca regresan de golpe)
function motion(a,t,W,H){const s=Math.sin(t*.25),c=Math.cos(t*.25);let dx=0,dy=0,z=1.3,r=0;
if(a==='zigzag'){const P=[[1,1],[-1,1],[1,0],[-1,-1]],q=mod(t/4,6),k=q<3?q:6-q,i=Math.min(2,Math.floor(k)),f=k-i,e=f*f*(3-2*f);dx=(P[i][0]+(P[i+1][0]-P[i][0])*e)*W*.16;dy=(P[i][1]+(P[i+1][1]-P[i][1])*e)*H*.16;z=1.36}else if(a==='diagonal'){dx=s*W*.13;dy=s*H*.13}else if(a==='diagonal2'){dx=s*W*.13;dy=-s*H*.13}else if(a==='horizontal')dx=s*W*.14;else if(a==='vertical')dy=s*H*.14;
else if(a==='zoom')z=1.18+.15*s;else if(a==='orbit'){dx=c*W*.1;dy=s*H*.1}else if(a==='eight'){dx=s*W*.12;dy=Math.sin(t*.5)*H*.1}else if(a==='pendulum')r=s*.06;else if(a==='spiral'){const q=.5+.5*Math.sin(t*.11);dx=c*W*.1*q;dy=s*H*.1*q;z=1.25+q*.12}
else if(a==='pulse'){z=1.1+level(t)*.14}else if(a==='shake'){const l=level(t);dx=Math.sin(t*47)*W*.012*l;dy=Math.cos(t*39)*H*.012*l}else if(a==='drift'){dx=Math.sin(t*.17)*W*.08;dy=Math.cos(t*.13)*H*.08}else z=1.02;
return{dx,dy,z,r}}
function slot(t){const n=customMedia.length||($('rotateBg').checked?Object.keys(themes).length:0),def=Math.max(2,+$('bgInterval').value||8);if(!n)return null;const d=i=>customMedia[i]?.dur||def,total=Array.from({length:n},(_,i)=>d(i)).reduce((a,b)=>a+b);let x=t%total,i=0;while(x>=d(i))x-=d(i++);return{i,prev:(i+n-1)%n,age:x,n}}
function layer(i,t,W,H){const m=customMedia[i],{dx,dy,z,r}=motion($('bgAnimation').value,t,W,H),keys=Object.keys(themes);ctx.save();ctx.translate(W/2+dx,H/2+dy);ctx.rotate(r);ctx.scale(z,z);ctx.translate(-W/2,-H/2);
if(m)coverDraw(m.el,0,0,W,H);else{const col=themes[i===null?bg:keys[(keys.indexOf(bg)+i)%keys.length]],g=ctx.createLinearGradient(0,0,W,H);col.forEach((c,n)=>g.addColorStop(n/2,c));R(-W*.2,-H*.2,W*1.4,H*1.4,g);const rg=ctx.createRadialGradient(W*.7,H*.3,5,W*.7,H*.3,W*.5);rg.addColorStop(0,'#ffffff30');rg.addColorStop(1,'#fff0');R(0,0,W,H,rg);
if(bg==='grid'){for(let x=0;x<W*1.2;x+=W/22)R(x-W*.1,-H*.2,1,H*1.4,'#9feaff30');for(let y=0;y<H*1.2;y+=H/14)R(-W*.2,y-H*.1,W*1.4,1,'#9feaff30')}
if(bg==='waves'){ctx.strokeStyle='#8be6ff40';for(let j=0;j<13;j++){ctx.beginPath();for(let x=-W*.2;x<=W*1.2;x+=16)ctx.lineTo(x,H*(.5+j*.035)+Math.sin(x*.008+t*.6+j*.5)*H*.08);ctx.stroke()}}}
ctx.restore()}
drawBackground=function(t,W,H){const u=Math.min(W,H),s=slot(t),tr=$('bgTransition').value;
if(!s)layer(null,t,W,H);else if(s.age<1&&t>=1&&s.n>1&&tr!=='cut'){const q=ease(s.age);layer(s.prev,t,W,H);ctx.save();
if(tr==='fade')ctx.globalAlpha=q;else if(tr==='slide')ctx.translate((1-q)*W,0);else if(tr==='up')ctx.translate(0,(1-q)*H);else if(tr==='zoom'){ctx.globalAlpha=q;ctx.translate(W/2,H/2);ctx.scale(2-q,2-q);ctx.translate(-W/2,-H/2)}else if(tr==='spin'){ctx.translate(W/2,H/2);ctx.rotate((1-q)*2);ctx.scale(q,q);ctx.translate(-W/2,-H/2)}
else if(tr!=='flash'){ctx.beginPath();if(tr==='wipe')ctx.rect(0,0,W*q,H);if(tr==='circle')ctx.arc(W/2,H/2,Math.hypot(W,H)/2*q,0,7);if(tr==='blinds')for(let i=0;i<10;i++)ctx.rect(i*W/10,0,W/10*q,H);if(tr==='door')ctx.rect(W/2*(1-q),0,W*q,H);ctx.clip()}
layer(s.i,t,W,H);ctx.restore();if(tr==='flash'){ctx.globalAlpha=1-q;R(0,0,W,H,'#fff');ctx.globalAlpha=1}}else layer(s.i,t,W,H);
const o=+$('overlayAmount').value/100;if(o){ctx.globalAlpha=o;R(0,0,W,H,$('overlayColor').value);ctx.globalAlpha=1}
fx($('fxSelect').value,t,W,H,u,$('accentColor').value)};
const opts=o=>o.split(',').map(x=>{const[v,n]=x.split(':');return`<option value="${v}">${n}</option>`}).join('');
$('bgAnimation').innerHTML=opts('zigzag:Recorrido en zigzag,diagonal:Diagonal ↘↖,diagonal2:Diagonal ↗↙,horizontal:Lado a lado,vertical:Arriba y abajo,zoom:Zoom respirando,orbit:Órbita,eight:Figura en 8,spiral:Espiral,pendulum:Péndulo,drift:Flotar,pulse:Pulso al ritmo,shake:Vibrar al ritmo,none:Quieto');
$('bgTransition').innerHTML=opts('fade:Fundido,slide:Deslizar,up:Subir,zoom:Zoom,spin:Giro,wipe:Barrido,circle:Círculo,blinds:Persianas,door:Puerta,flash:Destello,cut:Corte directo');
$('bgTransition').insertAdjacentHTML('afterend',`<label class="field-label">Efecto de ambiente</label><select id="fxSelect">${opts('none:Ninguno,rain:Lluvia,snow:Nieve,stars:Estrellas,fireflies:Luciérnagas,bubbles:Burbujas,confetti:Confeti,rays:Rayos al ritmo')}</select><label class="field-label"><input type="checkbox" id="rotateBg"> Alternar fondos de diseño</label>`);
['fxSelect','rotateBg','bgAnimation','bgTransition'].forEach(i=>$(i).addEventListener('input',()=>draw()));
// Plantillas nuevas
const glow=(c,b)=>{ctx.shadowColor=c;ctx.shadowBlur=b};
const pop=p=>{const{s,x,y,ww,size}=p,q=1+level(p.t)*.18;ctx.translate(x+ww/2,y);ctx.scale(q,q);glow('#000',12);ctx.fillText(s,-ww/2,0)};
const tint=c=>(t,W,H)=>R(0,0,W,H,c);
window.EXTRA={
glitch:{word:p=>{const g=rnd(Math.floor(p.t*12)+p.i)>.75?p.size*.2:p.size*.03;ctx.fillStyle='#0ff';p.put(-g);ctx.fillStyle='#f0f';p.put(g);ctx.fillStyle=p.col;p.put()}},
party:{bg:(t,W,H,u,ac)=>fx('confetti',t,W,H,u,ac),word:p=>{ctx.fillStyle=`hsl(${(p.i*70+p.t*90)%360} 95% 68%)`;pop(p)}},
rave:{bg:(t,W,H,u)=>{R(0,0,W,H,'#05010dcc');ctx.lineWidth=u*.004;for(let i=0;i<10;i++){ctx.strokeStyle=`hsla(${i*36+t*80},100%,60%,${.2+level(t)})`;ctx.beginPath();ctx.moveTo(i%2?W:0,H);ctx.lineTo(W*(.5+.5*Math.sin(t*1.3+i)),0);ctx.stroke()}},word:p=>{glow(p.ac,30);pop(p)}},
comic:{bg:(t,W,H,u,ac)=>{R(0,0,W,H,'#ffd400');fx('rays',t,W,H,u,'#ff6a00')},word:p=>{ctx.lineWidth=p.size*.2;ctx.lineJoin='round';ctx.strokeStyle='#111';ctx.strokeText(p.s,p.x,p.y);p.put()}},
retrowave:{bg:(t,W,H,u)=>{R(0,0,W,H,'#14002ee6');dot(W/2,H*.62,u*.22,'#ff5fa2');R(0,H*.62,W,H,'#14002e');for(let i=0;i<10;i++)R(0,H*.62+Math.pow(mod(i/10+t*.15,1),2)*H*.38,W,3,'#22e4ff');ctx.strokeStyle='#22e4ff';ctx.lineWidth=2;for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2+i*W*.02,H*.62);ctx.lineTo(W/2+i*W*.14,H);ctx.stroke()}},word:p=>{glow('#ff2bd6',24);p.put()}},
lluvia:{bg:(t,W,H,u,ac)=>{R(0,0,W,H,'#0b1830aa');fx('rain',t,W,H,u,ac)},word:p=>{ctx.globalAlpha*=ease((p.age-p.i*.15)/.8);glow('#7fa8ff',20);p.put()}},
noche:{bg:(t,W,H,u,ac)=>{R(0,0,W,H,'#03051acc');fx('stars',t,W,H,u,ac);dot(W*.82,H*.2,u*.07,'#f4efd6')},word:p=>{glow('#cdd6ff',18);p.put(0,Math.sin(p.t+p.i)*p.size*.05)}},
nostalgia:{bg:tint('#704214aa'),word:p=>{ctx.globalAlpha*=ease(p.age/1.2);p.put()},post:(t,W,H)=>{for(let i=0;i<5;i++)R(rnd(i+Math.floor(t*10))*W,0,2,H,'#fff3')}},
mono:{bg:(t,W,H)=>{ctx.globalCompositeOperation='saturation';R(0,0,W,H,'#000');ctx.globalCompositeOperation='source-over';R(0,0,W,H,'#0008')},word:p=>{ctx.globalAlpha*=ease((p.age-p.i*.2)/.6);p.put()}},
invierno:{bg:(t,W,H,u,ac)=>{R(0,0,W,H,'#2b4566aa');fx('snow',t,W,H,u,ac)},word:p=>{glow('#fff',14);p.put()}},
carta:{bg:(t,W,H,u,ac)=>{R(0,0,W,H,'#1c0f14bb');fx('fireflies',t,W,H,u,ac)},word:p=>{ctx.globalAlpha*=ease((p.age-p.i*.22)/.7);p.put()}},
polaroid:{bg:(t,W,H,u)=>{R(0,0,W,H,'#2a2320dd');const s=Math.min(u*.42,H*.4);if(coverImage)cover((W-s)/2,H*.12,s,{frame:u*.02,tilt:Math.sin(t*.5)*.05})},word:p=>{ctx.translate(0,coverImage?canvas.height*.24:0);p.put()}}};
const NEW={glitch:['Glitch','Falla digital','Anton','#ffffff','#00ffff','up'],party:['Fiesta','Colores y confeti','Bangers','#ffffff','#ff4fa3','up'],rave:['Rave','Láser al ritmo','Anton','#ffffff','#39ff14','up'],comic:['Cómic','Explosión pop','Bangers','#ffffff','#ff3b30','up'],retrowave:['Retrowave','Sol de los 80','Monoton','#ffffff','#ff2bd6','up'],lluvia:['Lluvia','Azul y gotas','Cormorant Garamond','#e6efff','#7fa8ff','sad'],noche:['Noche','Luna y estrellas','Playfair Display','#eef0ff','#aab4ff','sad'],nostalgia:['Nostalgia','Película sepia','Special Elite','#fbe9c8','#d9a566','sad'],mono:['Blanco y negro','Sin color','Cormorant Garamond','#ffffff','#bbbbbb','sad'],invierno:['Invierno','Nieve suave','DM Sans','#ffffff','#bfe3ff','sad'],carta:['Carta','Luciérnagas','Shadows Into Light','#ffe9d6','#ffc478','sad'],polaroid:['Polaroid','Tu foto favorita','Caveat','#ffffff','#f2c9a0','sad']};
Object.assign(TPL,NEW);
const mood=id=>NEW[id]?.[5]||(['kinetic','neon','spectrum','vhs','karaoke'].includes(id)?'up':['dreamy','typewriter','cinematic'].includes(id)?'sad':'');
$('templates').insertAdjacentHTML('beforebegin','<div class="chips"><button data-m="" class="on">Todas</button><button data-m="up">Movidas</button><button data-m="sad">Melancólicas</button></div>');
$('templates').insertAdjacentHTML('beforeend',Object.entries(NEW).map(([id,v])=>`<button class="template" data-template="${id}"><span class="template-art" style="background:linear-gradient(135deg,#141024,${v[4]});font-family:'${v[2]}'">Aa</span><b>${v[0]}</b><small>${v[1]}</small></button>`).join(''));
document.querySelectorAll('.template').forEach(b=>b.onclick=()=>pick(b.dataset.template));
document.querySelectorAll('.chips button').forEach(c=>c.onclick=()=>{document.querySelectorAll('.chips button').forEach(x=>x.classList.toggle('on',x===c));document.querySelectorAll('.template').forEach(b=>b.hidden=!!c.dataset.m&&mood(b.dataset.template)!==c.dataset.m)});
