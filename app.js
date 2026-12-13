const $=id=>document.getElementById(id);
const audio=new Audio(); audio.preload="metadata";
const canvas=$("preview"),ctx=canvas.getContext("2d");
let audioUrl=null,lines=[],bg="aurora",raf=null,recording=false;
const themes={
aurora:["#07162e","#42206c","#0b1026"],sunset:["#35205d","#e96c78","#ffbd83"],ocean:["#061a38","#087b91","#071d3a"],noir:["#080910","#28283c","#05050a"],rose:["#542347","#bd668e","#24132f"],stars:["#080d2b","#30245a","#080d2b"]};
function format(t){if(!isFinite(t))return"00:00";return`${String(Math.floor(t/60)).padStart(2,"0")}:${String(Math.floor(t%60)).padStart(2,"0")}`}
function getLines(){return $("lyrics").value.split("\n").map(x=>x.trim()).filter(Boolean)}
function currentLine(t){let active=-1;lines.forEach((x,i)=>{if(x.time<=t)active=i});return active}
function draw(t=audio.currentTime||0){
 const w=canvas.width,h=canvas.height,colors=themes[bg];ctx.clearRect(0,0,w,h);
 let g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(1,colors[2]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // soft ambient light
 let rg=ctx.createRadialGradient(w*.75,h*.2,10,w*.75,h*.2,w*.7);rg.addColorStop(0,"#ffffff18");rg.addColorStop(1,"#ffffff00");ctx.fillStyle=rg;ctx.fillRect(0,0,w,h);
 if(bg==="stars"){for(let i=0;i<95;i++){let x=(i*173)%w,y=(i*97)%h;ctx.fillStyle=`rgba(255,255,255,${.15+(i%5)*.12})`;ctx.fillRect(x,y,2,2)}}
 // subtle moving equalizer
 for(let i=0;i<46;i++){let x=i*w/46;let hh=10+Math.abs(Math.sin(i*.47+t*1.4))*22;ctx.fillStyle="#ffffff16";ctx.fillRect(x,h-42-hh,3,hh)}
 ctx.textAlign="center";ctx.textBaseline="middle";
 const idx=currentLine(t),text=idx>=0?lines[idx].text:"";
 ctx.font=`600 ${Math.min(48,w/19)}px "${$("fontSelect").value}"`;ctx.shadowColor="#000";ctx.shadowBlur=18;ctx.fillStyle=$("textColor").value;
 const words=text.split(" ");let rows=[],row="";for(const word of words){let test=row?row+" "+word:word;if(ctx.measureText(test).width>w*.78&&row){rows.push(row);row=word}else row=test}if(row)rows.push(row);
 const fs=Math.min(48,w/19),lh=fs*1.35,start=h*.52-(rows.length-1)*lh/2;
 rows.forEach((r,i)=>ctx.fillText(r,w/2,start+i*lh,w*.82));
 ctx.shadowBlur=0;ctx.font=`500 ${Math.max(13,w/75)}px "DM Sans"`;ctx.fillStyle="#ffffff9c";ctx.fillText("LYRIX",w/2,h*.88);
}
function refreshTimings(){const wrap=$("timings");wrap.innerHTML="";lines.forEach((l,i)=>{let d=document.createElement("div");d.className="timing";d.innerHTML=`<span>${String(i+1).padStart(2,"0")}</span><span></span><input type="number" min="0" step=".1" value="${l.time.toFixed(1)}" aria-label="Tiempo en segundos">`;d.children[1].textContent=l.text;d.children[2].addEventListener("change",e=>{l.time=Math.max(0,Number(e.target.value)||0);draw()});wrap.appendChild(d)})}
function resetLines(){lines=getLines().map((text,i)=>({text,time:i===0?0:99999}));refreshTimings();draw()}
$("lyrics").addEventListener("input",()=>{resetLines()});
$("audioFile").addEventListener("change",e=>{let f=e.target.files[0];if(!f)return;if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(f);audio.src=audioUrl;$("fileName").textContent=f.name;$("trackTitle").textContent=f.name;$("emptyPreview").style.display="none";$("playBtn").disabled=false;$("seek").disabled=false;$("markBtn").disabled=false;$("exportBtn").disabled=false;});
audio.addEventListener("loadedmetadata",()=>{$("duration").textContent=format(audio.duration);$("time").textContent=`00:00 / ${format(audio.duration)}`});
audio.addEventListener("timeupdate",()=>{$("time").textContent=`${format(audio.currentTime)} / ${format(audio.duration)}`;$("seek").value=audio.duration?audio.currentTime/audio.duration*100:0;draw()});
$("playBtn").onclick=()=>{if(audio.paused){audio.play();$("playBtn").textContent="Ⅱ"}else{audio.pause();$("playBtn").textContent="▶"}};
$("seek").oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100;draw()};
$("markBtn").onclick=()=>{let pending=lines.find(x=>x.time===99999);if(pending){pending.time=audio.currentTime;refreshTimings();draw()}else if(!lines.length){$("status").textContent="Primero escribe la letra."}else{$("status").textContent="Todas las líneas tienen tiempo. Puedes editarlas abajo."}};
$("sampleBtn").onclick=()=>{$("lyrics").value="Cuando se apague la ciudad\nY no quede nadie más\nVoy siguiendo aquella luz\nQue me lleva hasta el mar\n\nY si mañana vuelvo a empezar\nQue sea contigo una vez más";resetLines()};
document.querySelectorAll(".bg-choice").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bg-choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");bg=b.dataset.bg;draw()});
["fontSelect","textColor"].forEach(id=>$(id).addEventListener("input",()=>draw()));
$("format").onchange=()=>{let f=$("format").value;canvas.width=f==="portrait"?720:f==="square"?900:1280;canvas.height=f==="portrait"?1280:f==="square"?900:720;draw()};
$("autoBtn").onclick=async()=>{const area=$("keyArea");if(area.classList.contains("hidden")){area.classList.remove("hidden");$("status").textContent="Pega tu API key de Groq y vuelve a pulsar el botón.";return}
 const key=$("apiKey").value.trim(),file=$("audioFile").files[0];if(!file){$("status").textContent="Primero sube tu canción.";return}if(!key){$("status").textContent="Falta tu API key de Groq.";return}
 $("autoBtn").disabled=true;$("status").textContent="La IA está escuchando tu canción…";
 try{const fd=new FormData();fd.append("file",file);fd.append("model","whisper-large-v3-turbo");fd.append("response_format","verbose_json");fd.append("language","es");
 const res=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:fd});if(!res.ok)throw new Error((await res.json()).error?.message||"Error de transcripción");
 const data=await res.json();$("lyrics").value=data.text||"";resetLines();if(data.segments?.length){let words=lines;let segs=data.segments;let cursor=0;segs.forEach(s=>{let t=s.text.trim();let match=words.find((l,i)=>i>=cursor&&l.text.toLowerCase().includes(t.toLowerCase().slice(0,Math.min(10,t.length))));if(match){match.time=s.start;cursor=words.indexOf(match)+1}});refreshTimings()}$("status").textContent="Letra obtenida. Revísala: la IA puede confundir palabras al cantar."}
 catch(err){$("status").textContent="No se pudo transcribir: "+err.message}
 finally{$("autoBtn").disabled=false}
};
async function exportVideo(){
 if(!audioUrl){return}if(lines.some(x=>x.time===99999)){$("status").textContent="Marca el tiempo de todas las líneas antes de exportar.";return}
 const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")?"video/webm;codecs=vp9,opus":"video/webm";
 if(!canvas.captureStream||!window.MediaRecorder){$("status").textContent="Tu navegador no permite exportar video. Prueba Chrome o Edge.";return}
 $("exportBtn").disabled=true;$("status").textContent="Preparando video…";
 try{
 audio.pause();audio.currentTime=0;draw(0);
 const stream=canvas.captureStream(30);
 let audioStream=null;
 if(audio.captureStream)audioStream=audio.captureStream();else if(audio.mozCaptureStream)audioStream=audio.mozCaptureStream();
 if(audioStream)audioStream.getAudioTracks().forEach(t=>stream.addTrack(t));
 const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000});let chunks=[];
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 recorder.onstop=()=>{let blob=new Blob(chunks,{type:"video/webm"});let url=URL.createObjectURL(blob);let a=document.createElement("a");a.href=url;a.download="LYRIX-video.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);$("status").textContent="¡Listo! Tu video se descargó."; $("exportBtn").disabled=false;};
 recorder.start(250);recording=true;await audio.play();$("status").textContent="Renderizando… no cierres esta pestaña.";
 const tick=()=>{draw(audio.currentTime);if(recording&& !audio.ended)raf=requestAnimationFrame(tick);else if(recording){recording=false;recorder.stop();stream.getTracks().forEach(t=>t.stop());audio.pause();$("playBtn").textContent="▶"}};
 raf=requestAnimationFrame(tick);audio.onended=()=>{if(recording){recording=false;cancelAnimationFrame(raf);recorder.stop();stream.getTracks().forEach(t=>t.stop())}};
 }catch(err){recording=false;$("status").textContent="Error al exportar: "+err.message;$("exportBtn").disabled=false}
}
$("exportBtn").onclick=exportVideo;
resetLines();draw();