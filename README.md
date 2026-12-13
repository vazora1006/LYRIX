# LYRIX — Editor de videos lyric

Aplicación web estática para GitHub Pages. No requiere servidor ni instalación.

## Publicar en GitHub Pages
1. Descomprime `LYRIX.zip`.
2. Sube `index.html`, `style.css`, `app.js`, `studio.js`, `more.js`, `editor.js`, `inter.js`, `polish.js`, `ui.js`, `export.js`, `mp4-muxer.js` y `README.md` a la raíz del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**, `main` y `/ (root)`.
5. Guarda y espera a que Pages publique los cambios.

## Funciones
- Importar audio local y reproducirlo.
- Escribir letra, marcar versos durante la reproducción y editar inicio/fin desde el editor de escenas.
- Crear y editar escenas sin letra para intros, solos e instrumentales. Elige portada centrada, título/artista, mensaje o fondo limpio.
- Datos del proyecto: título, artista, créditos y portada.
- Doce plantillas animadas: Minimal, Cinematic, Karaoke, Retro VHS, Neon, Scrapbook, Kinetic, Spectrum, Typewriter, Split Screen, Dreamy y Editorial.
- Editor final con línea de tiempo (mover, recortar, dividir, borrar y repartir versos).
- Animaciones de texto y movimiento de fondo, incluido recorrido diagonal de esquina a esquina.
- Fondos de diseño incorporados y carga múltiple de imágenes o videos como fondos rotativos.
- Colores, filtro, tamaño de texto, formato y resolución personalizada.
- Exportación MP4 (o WebM si el navegador no graba MP4) a 30 o 60 FPS.

## Transcripción
La transcripción usa Groq Whisper y requiere API key. La clave se escribe en la interfaz y se envía directamente desde el navegador a Groq; no se guarda en el repositorio ni en almacenamiento local. Revisa siempre la letra generada, especialmente si hay voces cantadas, coros o efectos.

## Notas y limitaciones
- La exportación se graba en tiempo real en el navegador. Un video de 3 minutos tarda aproximadamente 3 minutos en generarse; una exportación verdaderamente más rápida que tiempo real requiere un motor de renderizado distinto o backend.
- La compatibilidad con exportar audio capturado desde el elemento de audio depende del navegador. Se recomienda Chrome o Edge de escritorio.
- Los fondos personalizados se reproducen en secuencia, cambiando según el intervalo configurado. Los videos se silencian para que solo se escuche la canción.
- Los archivos se procesan localmente, excepto cuando el usuario solicita transcripción con Groq.


## Actualización de diseño
- Se corrigió el sistema de coordenadas de las plantillas para que portada y letra se dibujen en la posición correcta en formatos horizontal, vertical y cuadrado.
- Se añadieron nuevas composiciones visuales sin cambiar el flujo de trabajo del editor.
