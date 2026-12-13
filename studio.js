/* LYRIX Studio: plantillas, posiciones seguras y línea de tiempo */
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@700&family=Playfair+Display:ital,wght@0,700;1,700&family=Special+Elite&family=VT323&display=swap">');
// id: nombre, descripción, fuente, color de texto, acento
const TPL={minimal:['Minimal','Limpio y suave','DM Sans','#ffffff','#a78bfa'],
cinematic:['Cinematic','Barras de cine','Playfair Display','#f4ead5','#d6a85c'],
karaoke:['Karaoke','Se ilumina al cantar','Space Grotesk','#ffffff','#ffd43b'],
vhs:['Retro VHS','Cinta y distorsión','VT323','#f5f5f5','#ff3d7f'],
neon:['Neon','Letrero luminoso','Space Grotesk','#ffffff','#22e4ff'],
scrapbook:['Scrapbook','Papel y recortes','Caveat','#2b2320','#d9574a'],
kinetic:['Kinetic','Palabras que saltan','Anton','#ffffff','#ff5c35'],
spectrum:['Spectrum','Barras de audio','Space Grotesk','#ffffff','#5dffb0'],
typewriter:['Typewriter','Carta a máquina','Special Elite','#2a241d','#8c3b2a'],
split:['Split Screen','Portada y letra','DM Sans','#ffffff','#ec8fc5'],
dreamy:['Dreamy','Partículas y luz','Playfair Display','#fff4fb','#ffb3e1'],
editorial:['Editorial','Estilo revista','Anton','#171414','#e3362c']};
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-clamp(v),3),rnd=n=>{const x=Math.sin(n*91.7)*43758.5;return x-Math.floor(x)};
function sceneAt(t){const s=activeScene(t);if(!s)return null;const next=Math.min(...lines.filter(l=>l.start>s.start).map(l=>l.start));const end=Number.isFinite(s.end)?s.end:Number.isFinite(next)?next:s.start+4;return t<end||(!Number.isFinite(s.end)&&!Number.isFinite(next))?{...s,end}:null}
// Ajusta la letra para que siempre quepa dentro de su caja
function fit(text,b,size,font){let rows;for(;;size*=.92){ctx.font=`700 ${size}px "${font}"`;rows=wrap(text,b.w,ctx);if(size<14||(rows.length*size*1.2<=b.h&&rows.every(r=>ctx.measureText(r).width<=b.w)))return{rows,size}}}
function words(text,b,size,font,align,fn){const f=fit(text,b,size,font);let i=0;const top=b.y+b.h/2-(f.rows.length-1)*f.size*.6;ctx.textAlign='left';ctx.textBaseline='middle';f.rows.forEach((r,n)=>{let x=align==='left'?b.x:b.x+(b.w-ctx.measureText(r).width)/2;r.split(' ').forEach(word=>{const ww=ctx.measureText(word).width;ctx.save();fn(word,x,top+n*f.size*1.2,ww,i++,f.size);ctx.restore();x+=ww+ctx.measureText(' ').width})})}
function cover(x,y,s,{round=.04,tilt=0,frame=0}={}){if(!coverImage)return;ctx.save();ctx.translate(x+s/2,y+s/2);ctx.rotate(tilt);ctx.shadowColor='#0009';ctx.shadowBlur=s*.12;if(frame){ctx.fillStyle='#fbf7ee';ctx.fillRect(-s/2-frame,-s/2-frame,s+frame*2,s+frame*4)}roundedRect(ctx,-s/2,-s/2,s,s,s*round);ctx.fillStyle='#000';ctx.fill();ctx.clip();coverDraw(coverImage,-s/2,-s/2,s,s);ctx.restore()}
let analyser=null,freq,srcUsed;
audio.addEventListener('playing',()=>{try{if(srcUsed!==audio.src&&audio.captureStream){const ac=new AudioContext();analyser=ac.createAnalyser();analyser.fftSize=128;freq=new Uint8Array(64);ac.createMediaStreamSource(audio.captureStream()).connect(analyser);srcUsed=audio.src}}catch(e){analyser=null}const loop=()=>{if(audio.paused||recording)return;draw();head();requestAnimationFrame(loop)};loop()});
draw=function(t=audio.currentTime||0){
const W=canvas.width,H=canvas.height,u=Math.min(W,H),tall=H>W*.9,k=template;
const col=$('textColor').value,ac=$('accentColor').value,font=$('fontSelect').value,fs=u*.075*$('textSize').value/100;
const title=$('songTitle').value.trim(),artist=$('artistName').value.trim();
ctx.save();ctx.clearRect(0,0,W,H);drawBackground(t,W,H);
const silent=isSilent(t),sc=sceneAt(t),text=silent?($('silenceStyle').value==='message'?$('silenceMessage').value||'♪':''):sc?sc.text:'';
const speed=+($('textSpeed')?.value||1),age=(sc?t-sc.start:9)*speed,p=ease(age/.45),prog=sc?clamp((t-sc.start)/Math.max(.5,(sc.end-sc.start)*.9)*speed):0;
const paper=(c)=>{ctx.fillStyle=c;ctx.fillRect(0,0,W,H)};
let box={x:W*.09,y:H*.2,w:W*.82,h:H*.6},align='center';
const showC=coverImage&&$('showCover').checked;
if(k==='scrapbook'){paper('#e8dcc4');for(let i=0;i<900;i++){ctx.fillStyle='#6b543018';ctx.fillRect(rnd(i)*W,rnd(i+7)*H,3,3)}}
if(k==='typewriter')paper('#efe6d2');
if(k==='editorial'){paper('#f1eee8');ctx.fillStyle=ac;ctx.fillRect(W*.06,H*.06,W*.88,u*.012);ctx.fillStyle=col;ctx.font=`400 ${u*.11}px Anton`;ctx.textBaseline='top';ctx.fillText((artist||'LYRIX').toUpperCase(),W*.06,H*.085,W*.88)}
// Portada y letra ocupan zonas separadas (horizontal y vertical)
if(!silent&&showC&&['split','scrapbook','editorial','cinematic','spectrum'].includes(k)){
 if(k==='cinematic'){const s=u*.13;cover(W*.05,H*.14,s)}
 else if(k==='spectrum'){const s=u*.27;cover((W-s)/2,H*.09,s,{round:.5});box={x:W*.09,y:H*.45,w:W*.82,h:H*.25}}
 else{const s=tall?Math.min(W*.6,H*.32):Math.min(W*.32,H*.55),y=tall?H*.22:(H-s)/2+(k==='editorial'?H*.06:0);
 cover(tall?(W-s)/2:W*.08,y,s,{tilt:k==='scrapbook'?-.05:0,frame:k==='scrapbook'?u*.018:0});
 box=tall?{x:W*.08,y:H*.6,w:W*.84,h:H*.28}:{x:W*.48,y:H*.25,w:W*.45,h:H*.55};align=tall?'center':'left'}}
if(k==='dreamy')for(let i=0;i<60;i++){const r=u*(.003+rnd(i)*.018);ctx.fillStyle=`rgba(255,200,240,${.08+rnd(i+3)*.22})`;ctx.shadowColor=ac;ctx.shadowBlur=r*2;ctx.beginPath();ctx.arc(rnd(i+1)*W+Math.sin(t*.4+i)*u*.03,((rnd(i+2)*H-t*u*.012*(1+rnd(i)))%H+H)%H,r,0,7);ctx.fill()}
ctx.shadowBlur=0;
const X=(window.EXTRA||{})[k]||{};window.AGE=age;window.SEED=sc?Math.floor(sc.start*10):1;if(X.h)box={x:W*.1,y:H*(.5-X.h/2),w:W*.8,h:H*X.h};if(X.bg)X.bg(t,W,H,u,ac);
if(k==='spectrum'){if(analyser)analyser.getByteFrequencyData(freq);const n=48,bw=W*.8/n;for(let i=0;i<n;i++){const v=analyser&&!audio.paused?freq[i]/255:.08+.1*Math.abs(Math.sin(t*3+i*.6));ctx.fillStyle=ac;ctx.fillRect(W*.1+i*bw,H*.87-v*H*.17,bw*.6,v*H*.17)}}
if(silent){const s=silences.find(s=>t>=s.start&&t<s.end),a=ease((t-s.start)/1),m=$('silIn')?.value;ctx.globalAlpha=Math.min(a,ease((s.end-t)/.7));ctx.translate(W/2,H/2+(m==='rise'?(1-a)*H*.12:0));if(m==='zoom')ctx.scale(.8+.2*a,.8+.2*a);ctx.translate(-W/2,-H/2);if(m==='blur')ctx.filter=`blur(${(1-a)*18}px)`}
else if(sc&&t<sc.end)ctx.globalAlpha=clamp((sc.end-t)/.25);
if(silent&&$('silenceStyle').value!=='message'){const m=$('silenceStyle').value;if(m==='cover'&&coverImage)cover((W-u*.4)/2,H*.2,u*.4);if(m!=='clean'){ctx.fillStyle=col;words(title||'Instrumental',{x:W*.1,y:H*(m==='cover'?.66:.4),w:W*.8,h:H*.12},fs,font,'center',(s,x,y)=>ctx.fillText(s,x,y));ctx.fillStyle=ac;ctx.font=`600 ${u*.03}px "DM Sans"`;ctx.textAlign='center';ctx.fillText(artist,W/2,H*(m==='cover'?.83:.58))}}
else if(text){
 if(k==='karaoke'){ctx.fillStyle='#0008';roundedRect(ctx,W*.05,box.y+box.h*.15,W*.9,box.h*.7,u*.03);ctx.fill()}
 if(k==='typewriter'){ctx.strokeStyle='#8c3b2a33';for(let y=H*.15;y<H*.9;y+=u*.07){ctx.beginPath();ctx.moveTo(W*.07,y);ctx.lineTo(W*.93,y);ctx.stroke()}}
 if(k==='cinematic')box={x:W*.12,y:H*.58,w:W*.76,h:H*.24};
 const n=text.split(/\s+/).length,anim=$('textAnimation').value;let typed=Math.floor(age*18);
 if(!['kinetic','typewriter','karaoke'].includes(k)){ctx.globalAlpha*=anim==='none'?1:p;ctx.translate(0,anim==='rise'?(1-p)*u*.05:0);if(anim==='slide')ctx.translate((1-p)*W*.08,0);if(anim==='blur')ctx.filter=`blur(${(1-p)*12}px)`}
 words(text,box,fs*(k==='kinetic'||k==='editorial'?1.35:k==='scrapbook'?1.25:1),font,align,(s,x,y,ww,i,size)=>{
  ctx.fillStyle=col;const put=(dx=0,dy=0,v=s)=>ctx.fillText(v,x+dx,y+dy);
  if(X.word)X.word({s,x,y,ww,i,size,t,age,ac,col,put})
  else if(k==='karaoke'){const q=clamp(prog*n-i);ctx.fillStyle='#ffffff66';put();ctx.beginPath();ctx.rect(x,y-size,ww*q,size*2);ctx.clip();ctx.fillStyle=ac;put()}
  else if(k==='kinetic'){const q=ease((age-i*Math.min(.18,(sc?sc.end-sc.start:3)/n*.6))/.3);if(!q)return;ctx.globalAlpha=q;ctx.translate(x+ww/2,y);ctx.rotate((1-q)*(i%2?.5:-.5));ctx.scale(2-q,2-q);ctx.fillStyle=i%3===2?ac:col;ctx.fillText(s,-ww/2,0)}
  else if(k==='typewriter'){const v=s.slice(0,Math.max(0,typed));typed-=s.length+1;put(0,0,v);if(typed<0&&typed>=-s.length-1&&t%1<.6)ctx.fillRect(x+ctx.measureText(v).width+4,y-size*.4,size*.08,size*.8)}
  else if(k==='neon'){ctx.shadowColor=ac;ctx.shadowBlur=size*(.6+.1*Math.sin(t*9));ctx.strokeStyle=ac;ctx.lineWidth=size*.07;ctx.strokeText(s,x,y);put();put()}
  else if(k==='vhs'){const g=t%3<.15?size*.15:size*.035;ctx.globalCompositeOperation='screen';ctx.fillStyle='#ff0055';put(-g);ctx.fillStyle='#00e5ff';put(g);ctx.fillStyle=col;put()}
  else{if(k==='dreamy'){ctx.shadowColor=ac;ctx.shadowBlur=size*.5}else if(!['scrapbook','editorial'].includes(k)){ctx.shadowColor='#000';ctx.shadowBlur=18}put(0,k==='dreamy'?Math.sin(t*1.5+i)*size*.06:0)}
 })}
ctx.restore();ctx.save();if(X.post)X.post(t,W,H,u,ac);
if(k==='cinematic'){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H*.11);ctx.fillRect(0,H*.89,W,H*.11)}
if(k==='vhs'){ctx.fillStyle='#0004';for(let y=0;y<H;y+=6)ctx.fillRect(0,y,W,2);ctx.fillStyle='#fff2';ctx.fillRect(0,(t*H*.18)%H,W,H*.015);ctx.fillStyle='#fff';ctx.font=`${u*.05}px VT323`;ctx.fillText('PLAY ▶  '+fmt(t),W*.06,H*.1)}
if($('showCredits').checked){ctx.fillStyle=col;ctx.globalAlpha=.75;ctx.font=`600 ${u*.022}px "DM Sans"`;ctx.textAlign='center';ctx.fillText([title,artist,$('creditLine').value.trim()].filter(Boolean).join('  ·  '),W/2,H*.945,W*.9)}
ctx.restore()};
// Selector de plantillas
$('templates').innerHTML=Object.entries(TPL).map(([id,v])=>`<button class="template" data-template="${id}"><span class="template-art art-${id}">Aa</span><b>${v[0]}</b><small>${v[1]}</small></button>`).join('');
function pick(id){template=id;const[, ,f,c,a]=TPL[id];const sel=$('fontSelect');if(![...sel.options].some(o=>o.value===f))sel.add(new Option(f,f));sel.value=f;$('textColor').value=c;$('accentColor').value=a;document.querySelectorAll('.template').forEach(b=>b.classList.toggle('active',b.dataset.template===id));draw();document.fonts.load(`40px "${f}"`).then(()=>draw())}
document.querySelectorAll('.template').forEach(b=>b.onclick=()=>pick(b.dataset.template));
pick('minimal');
