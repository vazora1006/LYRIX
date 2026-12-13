/* Interfaz por pestañas */
$('silenceStyle').insertAdjacentHTML('afterend','<label class="field-label">Entrada del “sin letra”</label><select id="silIn"><option value="zoom">Acercar</option><option value="fade">Fundido</option><option value="rise">Subir</option><option value="blur">Desenfoque</option></select>');
const panel=document.querySelector('.controls'),secs=[...panel.querySelectorAll(':scope>.section')],tabs=document.createElement('nav');tabs.className='tabs';
const show=i=>{secs.forEach((s,n)=>s.hidden=n!==i);[...tabs.children].forEach((b,n)=>b.classList.toggle('on',n===i));panel.scrollTop=0};
[['🎵','Canción'],['✍️','Letra'],['🎨','Estilo'],['🖼️','Fondo'],['🚀','Exportar']].slice(0,secs.length).forEach(([ic,n],i)=>{const b=document.createElement('button');b.innerHTML=`<i>${ic}</i>${n}`;b.onclick=()=>show(i);tabs.append(b)});panel.prepend(tabs);show(0);
const list=document.querySelector('.timeline.panel');if(list){const d=document.createElement('details');d.className='fold';d.innerHTML='<summary>Lista de escenas (opcional)</summary>';list.before(d);d.append(list)}
