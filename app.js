const $=id=>document.getElementById(id),audio=new Audio();audio.preload='metadata';
const canvas=$('preview'),ctx=canvas.getContext('2d',{alpha:false});
let audioUrl=null,bg='aurora',template='center',lines=[],silences=[],silenceStart=null,customMedia=[],coverImage=null,coverUrl=null,recording=false,raf=0,selectedScene=0,lastFrame=0;
const themes={aurora:['#07162e','#42206c','#0b1026'],sunset:['#35205d','#e96c78','#ffbd83'],ocean:['#061a38','#087b91','#071d3a'],noir:['#080910','#28283c','#05050a'],rose:['#542347','#bd668e','#24132f'],stars:['#080d2b','#30245a','#080d2b'],nebula:['#170d35','#71438f','#10263f'],ember:['#170d19','#8e3c24','#190c1c'],forest:['#081c18','#315d3e','#06130f'],mono:['#33333b','#111116','#050507'],grid:['#10152c','#34205b','#10152c'],waves:['#071a30','#145c78','#081326']};
const fmt=t=>{t=Math.max(0,Number(t)||0);return`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`};
function getLines(){return $('lyrics').value.split('\n').map(s=>s.trim()).filter(Boolean)}
function isSilent(t){return silences.some(s=>t>=s.start&&t<s.end)}
function activeScene(t){let found=null;lines.forEach((s,i)=>{if(Number.isFinite(s.start)&&s.start<=t&&(!found||s.start>=found.start))found={...s,index:i}});return found}
function currentMedia(t){if(!customMedia.length)return null;let interval=Math.max(2,Number($('bgInterval').value)||8);return customMedia[Math.floor(t/interval)%customMedia.length]}
function roundedRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.closePath()}
function coverDraw(img,x,y,w,h){if(!img)return;let iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;if(!iw||!ih)return;let scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale,sx=(iw-sw)/2,sy=(ih-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h)}
function drawBackground(t,w,h){
 const media=currentMedia(t),anim=$('bgAnimation').value,interval=Math.max(2,Number($('bgInterval').value)||8),phase=(t%interval)/interval;
 if(media&&media.ready){ctx.save();let zoom=1,dx=0,dy=0;if(anim==='diagonal'){dx=(phase-.5)*w*.18;dy=(phase-.5)*h*.16;zoom=1.18}else if(anim==='drift'){dx=Math.sin(t*.12)*w*.035;dy=Math.cos(t*.1)*h*.025;zoom=1.12}else if(anim==='zoom'){zoom=1.04+phase*.14}else if(anim==='orbit'){dx=Math.cos(t*.3)*w*.035;dy=Math.sin(t*.3)*h*.035;zoom=1.14}else zoom=1.02;
 ctx.translate(w/2+dx,h/2+dy);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h/2);coverDraw(media.el,0,0,w,h);ctx.restore();
 }else{let colors=themes[bg]||themes.aurora,g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(1,colors[2]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 let x=w*.72,y=h*.25;if(anim==='diagonal'){let p=(t%16)/16;x=w*(.12+p*.76);y=h*(.12+p*.72)}else if(anim==='drift'){x+=Math.sin(t*.18)*w*.08;y+=Math.cos(t*.14)*h*.06}else if(anim==='orbit'){x+=Math.cos(t*.35)*w*.12;y+=Math.sin(t*.35)*h*.12}
 let radius=Math.max(w,h)*.58*(anim==='pulse'?1+.08*Math.sin(t*2):1);let rg=ctx.createRadialGradient(x,y,5,x,y,radius);rg.addColorStop(0,'#ffffff25');rg.addColorStop(1,'#ffffff00');ctx.fillStyle=rg;ctx.fillRect(0,0,w,h);
 if(bg==='stars'||anim==='particles'){for(let i=0;i<105;i++){let px=(i*173+t*(i%4+1)*4)%w,py=(i*97+t*(i%5+1)*2)%h;ctx.fillStyle=`rgba(255,255,255,${.12+(i%5)*.12})`;ctx.fillRect(px,py,2+(i%3),2+(i%3))}}
 if(bg==='grid'){ctx.strokeStyle='#9feaff24';ctx.lineWidth=1;for(let x=0;x<w;x+=w/22){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=h/14){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}}
 if(bg==='waves'){ctx.strokeStyle='#8be6ff40';for(let j=0;j<13;j++){ctx.beginPath();for(let x=0;x<=w;x+=12){let yy=h*(.5+j*.035)+Math.sin(x*.008+t*.6+j*.5)*h*.08;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)}ctx.stroke()}}
 }
 const amount=Number($('overlayAmount').value)/100;if(amount>0){ctx.globalAlpha=amount;ctx.fillStyle=$('overlayColor').value;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
 if($('bgTransition').value==='wipe'&&customMedia.length){let p=(t%interval)/interval;if(p<.12){ctx.fillStyle='#05050a';ctx.globalAlpha=(.12-p)/.12;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}}
}
function drawCoverCenter(w,h,size){if(!coverImage)return;let x=(w-size)/2,y=h*.23;ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=size*.12;roundedRect(ctx,x,y,size,size,Math.max(8,size*.025));ctx.clip();coverDraw(coverImage,x,y,size,size);ctx.restore();ctx.strokeStyle='#ffffff88';ctx.lineWidth=Math.max(2,size*.004);roundedRect(ctx,x,y,size,size,Math.max(8,size*.025));ctx.stroke()}
function draw(t=audio.currentTime||0){
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);drawBackground(t,w,h);
 const silent=isSilent(t),scene=activeScene(t),text=scene?scene.text:'',elapsed=scene?Math.max(0,t-scene.start):0;
 const title=$('songTitle').value.trim(),artist=$('artistName').value.trim(),credit=$('creditLine').value.trim(),showCredits=$('showCredits').checked;
 const accent=$('accentColor').value,fs=Math.min(h*.066,w*.038)*Number($('textSize').value)/100;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#000';ctx.shadowBlur=20;
 if(silent){
   let mode=$('silenceStyle').value;
   if(mode==='cover'){let size=Math.min(w,h)*.29;drawCoverCenter(w,h,size);ctx.fillStyle=$('textColor').value;ctx.font=`700 ${h*.034}px "${$('fontSelect').value}"`;ctx.fillText(title||'Instrumental',w/2,h*.67,w*.82);ctx.font=`500 ${h*.025}px "DM Sans"`;ctx.fillStyle=accent;ctx.fillText(artist,w/2,h*.72,w*.82);if(showCredits&&credit){ctx.font=`400 ${h*.016}px "DM Sans"`;ctx.fillStyle='#ffffffb0';ctx.fillText(credit,w/2,h*.78,w*.84)}}
   else if(mode==='title'){ctx.fillStyle=$('textColor').value;ctx.font=`700 ${h*.045}px "${$('fontSelect').value}"`;ctx.fillText(title||'Instrumental',w/2,h*.47,w*.84);ctx.fillStyle=accent;ctx.font=`500 ${h*.027}px "DM Sans"`;ctx.fillText(artist,w/2,h*.54,w*.8)}
   else if(mode==='message'){ctx.fillStyle=$('textColor').value;ctx.font=`600 ${fs}px "${$('fontSelect').value}"`;ctx.fillText($('silenceMessage').value||'♪',w/2,h*.5,w*.8)}
 }else if(scene&&text){
   // Todas las plantillas se dibujan con coordenadas del lienzo, no mezclando
   // coordenadas globales con un canvas ya trasladado (causaba el salto a una esquina).
   const anim=$('textAnimation').value;
   const p=Math.min(1,elapsed/(anim==='type'?.85:.55));
   const alpha=anim==='fade'||anim==='blur'?p:1;
   const scale=anim==='pop'?.86+.14*p:1;
   const offset=anim==='rise'?(1-p)*h*.055:0;
   const side=anim==='slide'?(1-p)*w*.12:0;
   const font=$('fontSelect').value, color=$('textColor').value;
   const lineH=fs*1.28;
   const drawRows=(value,x,y,maxWidth,align='center',size=fs,fill=color)=>{
     ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;ctx.font=`700 ${size}px "${font}"`;
     let rows=wrap(value,maxWidth,ctx);let startY=y-(rows.length-1)*lineH/2;
     rows.forEach((r,i)=>{let out=anim==='type'?r.slice(0,Math.floor(r.length*p)):r;ctx.fillText(out,x,startY+i*lineH,maxWidth)});
     ctx.restore();
   };
   const coverAt=(x,y,size)=>{if(!coverImage)return;ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=size*.12;roundedRect(ctx,x,y,size,size,Math.max(8,size*.025));ctx.clip();coverDraw(coverImage,x,y,size,size);ctx.restore();ctx.save();ctx.strokeStyle='#ffffff88';ctx.lineWidth=Math.max(2,size*.004);roundedRect(ctx,x,y,size,size,Math.max(8,size*.025));ctx.stroke();ctx.restore()};
   ctx.save();ctx.globalAlpha=alpha;ctx.filter=anim==='blur'?`blur(${(1-p)*12}px)`:'none';
   ctx.translate(side,offset);ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-w/2,-h/2);
   if(template==='split'||template==='left'||template==='right'){
     const size=Math.min(h*.36,w*.30),cy=h*.5;
     if(template==='right'){coverAt(w-size-w*.09,cy-size/2,size);drawRows(text,w*.09,cy,w*.66,'left',fs)}
     else if(template==='left'){coverAt(w*.09,cy-size/2,size);drawRows(text,w*.91,cy,w*.66,'right',fs)}
     else{coverAt(w*.08,cy-size/2,size);drawRows(text,w*.53,cy,w*.38,'center',fs)}
   }else if(template==='cover'){
     let size=Math.min(w*.30,h*.42);coverAt((w-size)/2,h*.20,size);drawRows(text,w/2,h*.77,w*.82,'center',fs*.78);
   }else if(template==='poster'){
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=accent;ctx.font=`600 ${fs*.3}px "DM Sans"`;ctx.fillText((artist||'LYRIX').toUpperCase(),w/2,h*.28,w*.7);drawRows(text,w/2,h*.53,w*.82, 'center',fs*1.12);
   }else if(template==='karaoke'){
     let rows=wrap(text,w*.78,ctx),boxH=rows.length*lineH+lineH*.3;ctx.fillStyle='#ffffff35';roundedRect(ctx,w*.1,h*.5-boxH/2,w*.8,boxH,18);ctx.fill();drawRows(text,w/2,h*.5,w*.76,'center',fs,accent);
   }else if(template==='lower'){
     drawRows(text,w/2,h*.78,w*.82,'center',fs);
   }else if(template==='minimal'){
     ctx.fillStyle=accent;ctx.fillRect(w*.43,h*.42,w*.14,Math.max(3,h*.004));drawRows(text,w/2,h*.51,w*.72,'center',fs*.88);
   }else if(template==='vertical'){
     drawRows(text,w/2,h*.5,w*.52,'center',fs*.9);
   }else if(template==='framed'){
     ctx.strokeStyle=accent;ctx.lineWidth=Math.max(3,w*.002);ctx.strokeRect(w*.08,h*.16,w*.84,h*.68);ctx.strokeRect(w*.105,h*.185,w*.79,h*.63);drawRows(text,w/2,h*.5,w*.7,'center',fs);
   }else if(template==='stacked'){
     if(coverImage)coverAt(w*.42,h*.18,Math.min(w*.16,h*.22));drawRows(text,w/2,h*.67,w*.82,'center',fs*.9);
   }else if(template==='circle'){
     if(coverImage){let size=Math.min(w*.23,h*.32),x=(w-size)/2,y=h*.18;ctx.save();ctx.beginPath();ctx.arc(w/2,y+size/2,size/2,0,Math.PI*2);ctx.clip();coverDraw(coverImage,x,y,size,size);ctx.restore();ctx.beginPath();ctx.arc(w/2,y+size/2,size/2,0,Math.PI*2);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=4;ctx.stroke()}
     drawRows(text,w/2,h*.68,w*.78,'center',fs);
   }else if(template==='topline'){
     ctx.fillStyle=accent;ctx.textAlign='center';ctx.font=`600 ${fs*.27}px "DM Sans"`;ctx.fillText((artist||'LYRIX').toUpperCase(),w/2,h*.34,w*.8);drawRows(text,w/2,h*.53,w*.8,'center',fs);
   }else{
     drawRows(text,w/2,h*.52,w*.82,'center',fs);
   }
   ctx.restore();
 }
 ctx.restore();
 if(!silent&&template!=='split'&&template!=='poster'&&coverImage&&$('showCover').checked){let size=Math.min(w,h)*.12,pad=Math.min(w,h)*.045;ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=22;coverDraw(coverImage,pad,pad,size,size);ctx.strokeStyle='#ffffff88';ctx.lineWidth=2;ctx.strokeRect(pad,pad,size,size);ctx.restore()}
 if(showCredits&&title+artist+credit&&!silent){ctx.save();ctx.textAlign='center';ctx.fillStyle='#ffffffbd';ctx.shadowColor='#000';ctx.shadowBlur=9;ctx.font=`500 ${Math.max(14,h*.019)}px "DM Sans"`;ctx.fillText([title,artist,credit].filter(Boolean).join('  ·  '),w/2,h*.93,w*.9);ctx.restore()}
 else if(!silent){ctx.font=`500 ${Math.max(12,h*.014)}px "DM Sans"`;ctx.fillStyle='#ffffff80';ctx.textAlign='center';ctx.fillText('LYRIX',w/2,h*.965)}
}
function wrap(text,max,c){let words=text.split(/\s+/),rows=[],row='';for(let word of words){let test=row?row+' '+word:word;if(c.measureText(test).width>max&&row){rows.push(row);row=word}else row=test}if(row)rows.push(row);return rows}
function resetLines(){let old=lines.slice(),texts=getLines();lines=texts.map((text,i)=>({id:old[i]?.id||crypto.randomUUID?.()||String(Date.now()+i),text,start:old[i]?.start??(i===0?0:null),end:old[i]?.end??null,type:'lyric'}));renderScenes();draw()}
function renderScenes(){let box=$('sceneEditor');box.innerHTML='';let all=[...lines.map((s,i)=>({...s,index:i,type:'lyric'})),...silences.map((s,i)=>({...s,index:i,type:'silence'}))].sort((a,b)=>(a.start??999999)-(b.start??999999));if(!all.length){box.innerHTML='<div class="empty-scenes">Tus escenas aparecerán aquí cuando escribas la letra.</div>'}all.forEach(s=>{let card=document.createElement('div');card.className='scene-card'+(s.type==='lyric'&&s.index===selectedScene?' selected':'');let type=document.createElement('span');type.className='scene-type';type.textContent=s.type==='lyric'?'♪ VERSO':'◌ SIN LETRA';let text=document.createElement('input');text.className='scene-text';text.value=s.type==='lyric'?s.text:'Instrumental · '+fmt(s.start)+'–'+fmt(s.end);if(s.type==='silence')text.disabled=true;else text.addEventListener('change',()=>{lines[s.index].text=text.value;syncTextarea();draw()});let times=document.createElement('div');times.className='scene-time';let start=document.createElement('input');start.type='number';start.min=0;start.step='.1';start.placeholder='Inicio';start.value=Number.isFinite(s.start)?s.start.toFixed(1):'';start.title='Inicio en segundos';start.addEventListener('change',()=>{let v=Math.max(0,Number(start.value)||0);if(s.type==='lyric')lines[s.index].start=v;else silences[s.index].start=v;renderScenes();draw()});let end=document.createElement('input');end.type='number';end.min=0;end.step='.1';end.placeholder='Fin';end.value=Number.isFinite(s.end)?s.end.toFixed(1):'';end.title='Fin en segundos';end.addEventListener('change',()=>{let v=Math.max(0,Number(end.value)||0);if(s.type==='lyric')lines[s.index].end=v;else silences[s.index].end=v;renderScenes();draw()});times.append(start,end);let del=document.createElement('button');del.textContent='×';del.title='Eliminar escena';del.onclick=()=>{if(s.type==='lyric'){lines.splice(s.index,1);syncTextarea()}else silences.splice(s.index,1);renderScenes();draw()};card.append(type,text,times,del);card.addEventListener('click',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON')return;if(Number.isFinite(s.start)){audio.currentTime=s.start;draw(s.start)}if(s.type==='lyric'){selectedScene=s.index;renderScenes()}});box.append(card)});$('sceneCount').textContent=`${all.length} escenas`;}
function syncTextarea(){$('lyrics').value=lines.map(x=>x.text).join('\n')}
function refreshSilences(){let wrap=$('silenceList');wrap.innerHTML='';silences.forEach((s,i)=>{let d=document.createElement('div');d.className='silence-item';let label=document.createElement('span');label.textContent=`◌ ${fmt(s.start)} – ${fmt(s.end)} · Sin letra`;let del=document.createElement('button');del.textContent='×';del.title='Eliminar';del.onclick=()=>{silences.splice(i,1);refreshSilences();renderScenes();draw()};d.append(label,del);wrap.append(d)});renderScenes()}
function updateSize(w,h){canvas.width=w;canvas.height=h;document.querySelector('.canvas-wrap').style.aspectRatio=`${w}/${h}`;draw()}
$('audioFile').addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(f);audio.src=audioUrl;$('fileName').textContent=f.name;$('trackTitle').textContent=f.name;$('emptyPreview').style.display='none';$('playBtn').disabled=false;$('seek').disabled=false;$('markBtn').disabled=false;$('exportBtn').disabled=false;});
audio.addEventListener('loadedmetadata',()=>{$('duration').textContent=fmt(audio.duration);$('time').textContent=`00:00 / ${fmt(audio.duration)}`});
audio.addEventListener('timeupdate',()=>{$('time').textContent=`${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;$('seek').value=audio.duration?audio.currentTime/audio.duration*100:0;draw();});
$('playBtn').onclick=()=>{if(audio.paused){audio.play();$('playBtn').textContent='Ⅱ';customMedia.forEach(m=>{if(m.kind==='video')m.el.play().catch(()=>{})})}else{audio.pause();$('playBtn').textContent='▶';customMedia.forEach(m=>{if(m.kind==='video')m.el.pause()})}};
$('seek').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100;draw()};
$('lyrics').addEventListener('input',resetLines);
$('markBtn').onclick=()=>{let pending=lines.find(s=>s.start===null);if(!pending){$('status').textContent='Ya marcaste todos los versos. Puedes editar sus tiempos abajo.';return}pending.start=audio.currentTime;let idx=lines.indexOf(pending);if(idx>0&&lines[idx-1].end===null)lines[idx-1].end=audio.currentTime;selectedScene=idx;renderScenes();draw()};
$('silenceStart').onclick=()=>{if(!audioUrl){$('status').textContent='Primero sube una canción.';return}silenceStart=audio.currentTime;$('silenceStart').disabled=true;$('silenceEnd').disabled=false;$('status').textContent='Espacio sin letra iniciado.'};
$('silenceEnd').onclick=()=>{if(silenceStart===null)return;let end=audio.currentTime;if(end>silenceStart)silences.push({start:silenceStart,end});silenceStart=null;$('silenceStart').disabled=false;$('silenceEnd').disabled=true;refreshSilences();draw()};
$('sampleBtn').onclick=()=>{$('lyrics').value='Cuando se apague la ciudad\nY no quede nadie más\nVoy siguiendo aquella luz\nQue me lleva hasta el mar\n\nY si mañana vuelvo a empezar\nQue sea contigo una vez más';resetLines()};
$('addScene').onclick=()=>{let text='Nueva escena';lines.push({id:String(Date.now()),text,start:audio.currentTime||0,end:null,type:'lyric'});syncTextarea();selectedScene=lines.length-1;renderScenes();draw()};
$('addBlank').onclick=()=>{let start=audio.currentTime||0,end=Math.min(audio.duration||start+5,start+5);silences.push({start,end});refreshSilences();draw()};
document.querySelectorAll('.bg-choice').forEach(b=>b.onclick=()=>{document.querySelectorAll('.bg-choice').forEach(x=>x.classList.remove('active'));b.classList.add('active');bg=b.dataset.bg;customMedia.forEach(m=>m.active=false);draw()});
document.querySelectorAll('.template').forEach(b=>b.onclick=()=>{document.querySelectorAll('.template').forEach(x=>x.classList.remove('active'));b.classList.add('active');template=b.dataset.template;draw()});
['fontSelect','textColor','accentColor','overlayColor','overlayAmount','textSize','textAnimation','bgAnimation','songTitle','artistName','creditLine','showCredits','showCover','silenceStyle','silenceMessage','bgInterval','bgTransition'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='overlayAmount')$('overlayValue').textContent=$('overlayAmount').value+'%';if(id==='textSize')$('textSizeValue').textContent=$('textSize').value+'%';draw()}));
$('silenceStyle').onchange=()=>{$('silenceMessage').classList.toggle('hidden',$('silenceStyle').value!=='message');draw()};
$('format').onchange=()=>{let f=$('format').value;$('customResolution').classList.toggle('hidden',f!=='custom');if(f==='landscape')updateSize(1920,1080);if(f==='portrait')updateSize(1080,1920);if(f==='square')updateSize(1080,1080)};
$('applyResolution').onclick=()=>{let w=Math.round(+$('customW').value),h=Math.round(+$('customH').value);if(w<320||h<320||w>3840||h>3840){$('status').textContent='Usa dimensiones entre 320 y 3840 px.';return}updateSize(w,h);$('status').textContent=`Resolución aplicada: ${w} × ${h}`};
function addMedia(file){let url=URL.createObjectURL(file);if(file.type.startsWith('image/')){let img=new Image();img.onload=()=>{customMedia.push({name:file.name,kind:'image',el:img,url,ready:true});renderMedia();draw()};img.onerror=()=>URL.revokeObjectURL(url);img.src=url}else if(file.type.startsWith('video/')){let v=document.createElement('video');v.src=url;v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.addEventListener('loadeddata',()=>{customMedia.push({name:file.name,kind:'video',el:v,url,ready:true});renderMedia();draw()},{once:true});v.addEventListener('error',()=>URL.revokeObjectURL(url),{once:true})}}
function renderMedia(){let wrap=$('mediaList');wrap.innerHTML='';if(!customMedia.length){wrap.innerHTML='<small>Aún no hay fondos personalizados.</small>';return}customMedia.forEach((m,i)=>{let d=document.createElement('div');d.className='media-item';let label=document.createElement('span');label.textContent=(m.kind==='video'?'▶ ':'▧ ')+m.name;let del=document.createElement('button');del.textContent='Quitar';del.onclick=()=>{URL.revokeObjectURL(m.url);customMedia.splice(i,1);renderMedia();draw()};d.append(label,del);wrap.append(d)})}
$('mediaFiles').addEventListener('change',e=>{[...e.target.files].forEach(addMedia);e.target.value=''});
$('coverFile').addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;if(coverUrl)URL.revokeObjectURL(coverUrl);coverUrl=URL.createObjectURL(f);let img=new Image();img.onload=()=>{coverImage=img;$('coverName').textContent=f.name;draw()};img.src=coverUrl});
$('autoBtn').onclick=async()=>{if($('keyArea').classList.contains('hidden')){$('keyArea').classList.remove('hidden');$('status').textContent='Añade tu clave de Groq y pulsa de nuevo.';return}let key=$('apiKey').value.trim(),file=$('audioFile').files[0];if(!file||!key){$('status').textContent='Sube una canción y añade tu API key.';return}$('autoBtn').disabled=true;$('status').textContent='Transcribiendo…';try{let fd=new FormData();fd.append('file',file);fd.append('model','whisper-large-v3-turbo');fd.append('response_format','verbose_json');fd.append('language','es');let res=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+key},body:fd});if(!res.ok)throw new Error((await res.json()).error?.message||'Error de transcripción');let data=await res.json();$('lyrics').value=data.text||'';resetLines();if(data.segments?.length){let cursor=0;data.segments.forEach(seg=>{let target=lines.find((l,i)=>i>=cursor&&l.text.toLowerCase().includes(seg.text.trim().toLowerCase().slice(0,7)));if(target){target.start=seg.start;cursor=lines.indexOf(target)+1}});renderScenes()}$('status').textContent='Letra obtenida. Revisa y sincroniza los versos: el canto puede transcribirse con errores.'}catch(e){$('status').textContent='No se pudo transcribir: '+e.message}finally{$('autoBtn').disabled=false}};
async function exportVideo(){if(!audioUrl)return;if(silenceStart!==null){$('status').textContent='Termina el espacio sin letra antes de exportar.';return}if(lines.some(l=>l.start===null)){$('status').textContent='Hay versos sin tiempo. Márcalos o ajusta su inicio en el editor.';return}if(!canvas.captureStream||!window.MediaRecorder){$('status').textContent='Tu navegador no soporta la exportación. Prueba Chrome o Edge.';return}
 $('exportBtn').disabled=true;$('status').textContent='Preparando render…';try{audio.pause();audio.currentTime=0;customMedia.forEach(m=>{if(m.kind==='video'){m.el.currentTime=0;m.el.play().catch(()=>{})}});draw(0);let stream=canvas.captureStream(24),audioStream=audio.captureStream?audio.captureStream():audio.mozCaptureStream?.();if(audioStream)audioStream.getAudioTracks().forEach(t=>stream.addTrack(t));let mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')?'video/webm;codecs=vp9,opus':'video/webm';let recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:Number($('quality').value)}),chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{let blob=new Blob(chunks,{type:'video/webm'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='LYRIX-'+(($('songTitle').value||'video').replace(/[^a-z0-9-_]/gi,'_'))+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);stream.getTracks().forEach(t=>t.stop());customMedia.forEach(m=>{if(m.kind==='video')m.el.pause()});$('status').textContent='¡Video exportado! Descarga completada.';$('exportBtn').disabled=false};
 recorder.start(1000);recording=true;await audio.play();$('playBtn').textContent='Ⅱ';$('status').textContent='Exportando en tiempo real a 24 FPS. Puedes ver el avance en la vista previa.';lastFrame=0;const tick=now=>{if(!recording)return;if(now-lastFrame>=1000/24){draw(audio.currentTime);lastFrame=now}if(!audio.ended)raf=requestAnimationFrame(tick);else{recording=false;recorder.stop();audio.pause();$('playBtn').textContent='▶'}};raf=requestAnimationFrame(tick);audio.onended=()=>{if(recording){recording=false;cancelAnimationFrame(raf);recorder.stop();audio.pause();$('playBtn').textContent='▶'}}}catch(e){recording=false;$('status').textContent='Error al exportar: '+e.message;$('exportBtn').disabled=false}}
$('exportBtn').onclick=exportVideo;
resetLines();draw();
