# LYRIX

Editor de videos lyric gratuito que funciona como sitio estático en GitHub Pages.

## Publicar en GitHub Pages
1. Descomprime `LYRIX.zip`.
2. En GitHub crea un repositorio llamado `LYRIX`.
3. Sube **el contenido** de esta carpeta (index.html, style.css, app.js y README.md) a la raíz del repositorio.
4. Ve a **Settings → Pages**.
5. En **Build and deployment**, selecciona **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
6. Guarda y espera a que GitHub te dé la URL.

## Funciones
- Subir audio local (MP3, WAV, OGG, M4A según navegador).
- Editor de letra con una línea por verso.
- Transcripción automática opcional mediante Groq Whisper.
- Diez fondos originales generados por código, tipografías, color y formatos horizontal/vertical/cuadrado o resolución personalizada.
- Fondos e imágenes de portada propias; créditos de canción, artista y autor.
- Tramos instrumentales/silenciosos que ocultan la letra.
- Animaciones de texto (fundido, subida, zoom, máquina de escribir) y movimiento de fondos (deriva, partículas, pulso).
- Calidad de exportación configurable y captura optimizada a 24 fps.
- Sincronización manual: reproduce la canción y pulsa **Marcar línea** cuando deba aparecer cada verso; ajusta los segundos individualmente.
- Exportación local a WebM con audio y letra, desde Chrome/Edge.

## Transcripción automática
La transcripción requiere una API key de Groq. Se solicita solo al pulsar el botón, se envía desde el navegador a la API y no se guarda en archivos ni localStorage. No subas el proyecto con una clave escrita en el código. Consulta los límites y condiciones actuales de Groq. Whisper puede equivocarse con voces cantadas, efectos, coros o música fuerte; revisa siempre el resultado.

## Limitaciones de esta versión
- GitHub Pages solo aloja el frontend; no hay servidor propio.
- La exportación genera WebM (no MP4). Puedes convertirlo con una herramienta local gratuita si necesitas MP4.
- Para exportar, el navegador debe soportar `MediaRecorder` y captura de audio desde el elemento de reproducción. Chrome o Edge de escritorio son recomendables.
- La exportación en esta versión se graba en tiempo real para conservar la sincronía exacta del audio; bajar los fps o el bitrate reduce el trabajo y el tamaño, pero no permite exportar una canción completa en unos segundos. Una exportación realmente más rápida requiere un renderizador basado en WebCodecs/FFmpeg.
- Los archivos de audio se procesan localmente para reproducción/exportación; solo se envían a Groq si solicitas transcripción automática.
