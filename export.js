/* Vista vertical a tamaño normal y exportación MP4 a 30/60 FPS */
const sizeBase=updateSize,wrapEl=document.querySelector('.canvas-wrap');
const fitPreview=()=>{const r=canvas.width/canvas.height;wrapEl.style.maxWidth=r<=1?`calc(68vh * ${r})`:'';wrapEl.style.marginInline='auto'};
updateSize=(w,h)=>{sizeBase(w-w%2,h-h%2);fitPreview()};fitPreview();
$('quality').innerHTML='<option value="8000000">Buena</option><option value="12000000" selected>Alta (recomendada)</option><option value="20000000">Máxima</option>';
$('quality').insertAdjacentHTML('afterend','<label class="field-label">Cuadros por segundo</label><select id="fps"><option value="30" selected>30 FPS</option><option value="60">60 FPS (más fluido)</option></select>');
// Exportación cuadro por cuadro (WebCodecs): no depende de grabar la pantalla en vivo
const nap=()=>new Promise(r=>setTimeout(r,4));
async function pickVideo(base){for(const codec of['avc1.640034','avc1.4d0034','avc1.420034','vp09.00.51.08'])for(const hardwareAcceleration of['no-preference','prefer-software']){const cfg={...base,codec,hardwareAcceleration};let out=0,enc;
try{if(!(await VideoEncoder.isConfigSupported(cfg)).supported)continue;enc=new VideoEncoder({output:c=>out+=c.byteLength,error:()=>{}});enc.configure(cfg);const f=new VideoFrame(canvas,{timestamp:0});enc.encode(f,{keyFrame:true});f.close();await enc.flush();if(out)return cfg}catch(e){}finally{if(enc&&enc.state!=='closed')enc.close()}}
throw new Error('tu equipo no puede codificar este tamaño')}
async function seekVideos(t){for(const m of customMedia){if(m.kind!=='video'||!m.el.duration)continue;const to=t%m.el.duration;if(Math.abs(m.el.currentTime-to)<.001)continue;await new Promise(r=>{const done=()=>{clearTimeout(id);r()},id=setTimeout(done,1000);m.el.addEventListener('seeked',done,{once:true});m.el.currentTime=to})}}
let lastUrl;
async function exportMp4(){const say=m=>$('status').textContent=m,file=$('audioFile').files[0];
if(!file||recording)return;if(!$('silenceEnd').disabled)return say('Termina el “sin letra” antes de exportar.');
if(lines.some(l=>l.start===null))return say('Hay versos sin tiempo. Márcalos o usa “Repartir versos”.');
if(!window.VideoEncoder||!window.AudioEncoder){say('Este navegador no crea MP4; exportaré WebM. Para MP4 usa Chrome o Edge.');return exportVideo()}
const buttons=['exportBtn','tlExport','playBtn','tlPlay'].map($),live=analyser;let venc,aenc,failure;
buttons.forEach(b=>b.disabled=true);audio.pause();customMedia.forEach(m=>{if(m.kind==='video')m.el.pause()});recording=true;
try{say('Preparando audio…');await document.fonts.ready;
const buf=await new OfflineAudioContext(2,1,48000).decodeAudioData(await file.arrayBuffer()),L=buf.getChannelData(0),Rr=buf.getChannelData(Math.min(1,buf.numberOfChannels-1));
const fps=+$('fps').value,width=canvas.width,height=canvas.height,total=Math.ceil(buf.duration*fps);
const vcfg=await pickVideo({width,height,framerate:fps,bitrate:+$('quality').value*(fps===60?1.4:1)});
let acfg={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000};
if(!(await AudioEncoder.isConfigSupported(acfg)).supported)acfg={...acfg,codec:'opus'};
const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:vcfg.codec.startsWith('avc')?'avc':'vp9',width,height},audio:{codec:acfg.codec==='opus'?'opus':'aac',sampleRate:48000,numberOfChannels:2},fastStart:'in-memory',firstTimestampBehavior:'offset'});
const error=e=>failure=e;
venc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error});venc.configure(vcfg);
aenc=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error});aenc.configure(acfg);
for(let i=0;i<L.length;i+=4800){const n=Math.min(4800,L.length-i),data=new Float32Array(n*2);data.set(L.subarray(i,i+n));data.set(Rr.subarray(i,i+n),n);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data});aenc.encode(a);a.close()}
// Los efectos al ritmo leen el audio del archivo en cada cuadro
let pos=0;analyser={getByteFrequencyData(out){for(let k=0;k<64;k++){let re=0,im=0;for(let n=0;n<128;n++){const v=(L[pos+n]||0)*(.5-.5*Math.cos(n*Math.PI/64)),a=k*n*Math.PI/64;re+=v*Math.cos(a);im-=v*Math.sin(a)}const db=20*Math.log10(Math.hypot(re,im)/128+1e-9);out[k]=Math.max(0,Math.min(255,(db+100)*255/70))}}};
freq=freq||new Uint8Array(64);
for(let i=0;i<total;i++){if(failure)throw failure;const t=i/fps;pos=Math.floor(t*48000);await seekVideos(t);draw(t);
const f=new VideoFrame(canvas,{timestamp:Math.round(t*1e6),duration:Math.round(1e6/fps)});venc.encode(f,{keyFrame:i%(fps*2)===0});f.close();
while(venc.encodeQueueSize>6&&!failure)await nap();
if(i%10===0){say(`Creando video… ${Math.round(i/total*100)}%`);await nap()}}
say('Guardando…');await venc.flush();await aenc.flush();if(failure)throw failure;muxer.finalize();
const blob=new Blob([muxer.target.buffer],{type:'video/mp4'});if(blob.size<1000)throw new Error('el archivo salió vacío');
if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(blob);
const a=document.createElement('a');a.href=lastUrl;a.download=`LYRIX-${($('songTitle').value||'video').replace(/[^\p{L}\p{N}_-]/gu,'_')}.mp4`;a.textContent='Descargar otra vez';document.body.append(a);a.click();a.remove();
say(`¡Listo! ${(blob.size/1048576).toFixed(1)} MB. `);$('status').append(a)}
catch(e){say('No se pudo exportar: '+e.message)}
finally{for(const c of[venc,aenc])if(c&&c.state!=='closed')c.close();analyser=live;recording=false;buttons.forEach(b=>b.disabled=false);draw()}}
$('exportBtn').onclick=exportMp4;
