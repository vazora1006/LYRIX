/* Editor final y "sin letra" */
let open=null,sel=null,hist=[],peaks='';
const len=()=>audio.duration||60,z=()=>+$('tlZoom').value,snap=()=>{hist.push(JSON.stringify([lines,silences]));if(hist.length>50)hist.shift()};
const redo=()=>{syncTextarea();refreshSilences();draw()};
// "Sin letra" sigue activo hasta que vuelvas a marcar un verso
function startSil(){if(!audio.duration){$('status').textContent='Primero sube una canción.';return}if(open)return;snap();open={start:audio.currentTime,end:audio.duration};silences.push(open);$('silenceStart').disabled=true;$('silenceEnd').disabled=false;$('status').textContent='Sin letra activo. Termina cuando pulses “Marcar verso”.';redo()}
function endSil(){const s=open;if(!s)return null;s.end=Math.max(s.start+.1,audio.currentTime);open=null;$('silenceStart').disabled=false;$('silenceEnd').disabled=true;return s}
$('silenceStart').onclick=$('addBlank').onclick=startSil;$('silenceEnd').onclick=()=>{endSil();redo()};
const mark=$('markBtn').onclick;$('markBtn').onclick=()=>{snap();const s=endSil();if(!s)return mark();const t=audio.currentTime;
// Tras un "sin letra" siempre entra un verso: el pendiente, el siguiente o el que se interrumpió
const next=(lines[0]?.start===0&&s.start<.5)?lines[0]:lines.find(l=>l.start===null)||lines.filter(l=>l.start>=s.start).sort((x,y)=>x.start-y.start)[0];
if(next){lines.forEach(l=>{if(l!==next&&l.start!==null&&l.start<=s.start&&(l.end===null||l.end>s.start))l.end=s.start});next.start=t;if(next.end!==null&&next.end<=t+.2)next.end=null;selectedScene=lines.indexOf(next)}
else{const last=lines.filter(l=>l.start<=s.start).sort((x,y)=>y.start-x.start)[0];if(last)last.end=null}
$('status').textContent='Letra de vuelta.';redo()};
document.querySelector('.editor').insertAdjacentHTML('beforeend',`<div class="tl"><h3>Editor final</h3><div class="tl-bar"><button id="tlPlay" class="main">▶ / Ⅱ</button><button id="tlMark">＋ Marcar verso</button><button id="tlSil">◌ Sin letra</button><button id="tlSplit">✂ Dividir</button><button id="tlCopy">⧉ Duplicar</button><button id="tlDel">🗑 Borrar</button><button id="tlUndo">↶ Deshacer</button><button id="tlSpread">Repartir versos</button><label>Zoom <input id="tlZoom" type="range" min="10" max="120" value="30"></label><button id="tlExport" class="main">Exportar video</button></div>
<div class="tl-body"><div class="tl-names"><span>Audio</span><span>Letra</span><span>Sin letra</span><span>Fondos</span></div><div class="tl-scroll"><div id="tlTrack"></div></div></div><div id="tlInfo"></div></div>`);
function head(){const h=$('tlHead');if(h)h.style.left=audio.currentTime*z()+'px'}
function info(){const box=$('tlInfo');if(!sel){box.innerHTML='Toca un bloque para cambiar su texto y duración. También puedes arrastrar sus bordes.';return}const{o,kind}=sel;
const num=(id,l,v)=>`<label>${l}<input id="${id}" type="number" step="0.1" min="0" value="${v.toFixed(1)}"></label>`;
if(kind==='bg'){box.innerHTML=num('iDur','Duración (s)',o.dur||+$('bgInterval').value);$('iDur').onchange=e=>{o.dur=Math.max(1,+e.target.value);timeline();draw()};return}
const end=o.end??sel.end;box.innerHTML=(kind==='v'?'<label class="wide">Texto<input id="iText"></label>':'')+num('iA','Inicio',o.start)+num('iB','Fin',end)+num('iD','Duración',end-o.start);
if(kind==='v'){$('iText').value=o.text;$('iText').onchange=e=>{snap();o.text=e.target.value;redo()}}
const set=(a,b)=>{snap();o.start=Math.max(0,a);o.end=Math.max(o.start+.2,b);redo()};
$('iA').onchange=e=>set(+e.target.value,end);$('iB').onchange=e=>set(o.start,+e.target.value);$('iD').onchange=e=>set(o.start,o.start+ +e.target.value)}
function timeline(){const tr=$('tlTrack');if(!tr)return;const Z=z(),L=len();tr.style.width=L*Z+'px';tr.innerHTML=`<div class="tl-ruler"></div><svg viewBox="0 0 600 40" preserveAspectRatio="none"><path d="${peaks}"/></svg><i id="tlHead"></i>`;
for(let s=0;s<L;s+=Z<25?10:5)tr.firstChild.insertAdjacentHTML('beforeend',`<span style="left:${s*Z}px">${fmt(s)}</span>`);
tr.firstChild.onclick=tr.children[1].onclick=e=>{audio.currentTime=(e.clientX-tr.getBoundingClientRect().left)/Z;draw();head()};
const clip=(o,kind,top,a,b,label,move)=>{const d=document.createElement('div');d.className='clip '+kind+(sel?.o===o?' on':'');d.textContent=label;d.style.top=top+'px';const place=(a,b)=>{d.style.left=a*Z+'px';d.style.width=Math.max(14,(b-a)*Z)+'px'};place(a,b);
d.onpointerdown=e=>{sel={o,kind,end:b};d.setPointerCapture(e.pointerId);const x=e.clientX,mode=e.offsetX<10?'l':e.offsetX>d.offsetWidth-10?'r':'m';let moved=false;
d.onpointermove=m=>{const dt=(m.clientX-x)/Z;if(!moved){if(Math.abs(dt*Z)<3)return;snap();moved=true}place(...move(mode,dt));draw()};d.onpointerup=()=>{d.onpointermove=null;moved?redo():(timeline(),draw())}};tr.append(d)};
[[lines,'v',76],[silences,'sil',122]].forEach(([list,kind,top])=>list.forEach(o=>{if(!Number.isFinite(o.start))return;const a=o.start,b=o.end??Math.min(L,...list.filter(x=>x.start>a).map(x=>x.start));
clip(o,kind,top,a,b,kind==='v'?o.text:'Sin letra',(m,dt)=>{if(m==='l')o.start=Math.max(0,Math.min(b-.3,a+dt));else if(m==='r')o.end=Math.min(L,Math.max(a+.3,b+dt));else{o.start=Math.max(0,Math.min(L-(b-a),a+dt));o.end=o.start+b-a}return[o.start,o.end??b]})}));
if(customMedia.length){let a=0,i=0;while(a<L&&i<200){const m=customMedia[i%customMedia.length],d=m.dur||+$('bgInterval').value||8,s=a;clip(m,'bg',168,s,s+d,m.name,(mode,dt)=>{m.dur=Math.max(1,d+(mode==='l'?-dt:dt));return[s,s+m.dur]});a+=d;i++}}
head();info()}
const rs=renderScenes;renderScenes=()=>{rs();timeline()};const rm=renderMedia;renderMedia=()=>{rm();timeline()};
$('bgInterval').addEventListener('change',()=>{customMedia.forEach(m=>delete m.dur);timeline()});
$('tlZoom').oninput=timeline;audio.addEventListener('loadedmetadata',timeline);audio.addEventListener('timeupdate',head);audio.addEventListener('playing',()=>{const f=()=>{head();if(!audio.paused)requestAnimationFrame(f)};f()});
$('audioFile').addEventListener('change',async e=>{try{const buf=await new AudioContext().decodeAudioData(await e.target.files[0].arrayBuffer()),d=buf.getChannelData(0),n=Math.floor(d.length/600);peaks='';for(let i=0;i<600;i++){let m=0;for(let j=i*n;j<(i+1)*n;j+=50)m=Math.max(m,Math.abs(d[j]));peaks+=`M${i} ${20-m*19}v${m*38+1}`}timeline()}catch(x){}});
$('tlPlay').onclick=()=>$('playBtn').click();$('tlMark').onclick=()=>$('markBtn').click();$('tlSil').onclick=startSil;$('tlExport').onclick=()=>$('exportBtn').click();
$('tlDel').onclick=()=>{if(!sel||sel.kind==='bg')return;snap();if(sel.o===open)endSil();const l=sel.kind==='v'?lines:silences;l.splice(l.indexOf(sel.o),1);sel=null;redo()};
$('tlCopy').onclick=()=>{if(!sel||sel.kind==='bg')return;snap();const{o,kind,end}=sel,l=kind==='v'?lines:silences,b=o.end??end,c={...o,id:String(Date.now()),start:b,end:b+b-o.start};l.splice(l.indexOf(o)+1,0,c);redo()};
$('tlUndo').onclick=()=>{if(!hist.length)return;endSil();[lines,silences]=JSON.parse(hist.pop());sel=null;redo()};
$('tlSplit').onclick=()=>{const t=audio.currentTime,o=sel?.o,w=o?.text?.split(' '),end=o?.end??sel?.end;if(sel?.kind!=='v'||w.length<2||t<=o.start||t>=end)return void($('status').textContent='Elige un verso y pon la línea roja dentro de él.');snap();const h=Math.ceil(w.length/2);lines.splice(lines.indexOf(o)+1,0,{...o,id:String(Date.now()),text:w.slice(h).join(' '),start:t,end});o.text=w.slice(0,h).join(' ');o.end=t;redo()};
$('tlSpread').onclick=()=>{const free=lines.filter(l=>l.start===null);if(!audio.duration||!free.length)return;snap();const from=Math.max(0,...lines.map(l=>l.end??l.start??0)),step=(audio.duration-from)/free.length;free.forEach((l,i)=>{l.start=from+i*step;l.end=l.start+step});redo()};
timeline();draw();
