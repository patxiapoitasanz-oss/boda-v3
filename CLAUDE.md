# Isabel y Patxi · Guía de la web para Claude

La [invitación](https://patxiapoitasanz-oss.github.io/boda-v3/) y [¡A por el ramo!](https://patxiapoitasanz-oss.github.io/boda-v3/ramo/) se sirven como archivos estáticos desde la rama `main` de GitHub Pages. La versión vigente está en [v11/](v11/). La dirección principal abre `v11/`.

**Cada cambio va en una carpeta nueva.** Las versiones publicadas (`v4/`, `v5/`, `v10/` y `v11/`) no se modifican: copia la vigente en `vN/`, trabaja ahí con sus parámetros de versión, `canonical` y etiquetas `og:`, y cambia la redirección de la raíz solo cuando el propietario autorice publicarla. Los números de `v6` a `v9` corresponden a propuestas sin publicar.

## Primera prueba

No se necesita instalar paquetes para editar la invitación. Con Python 3 disponible, ejecuta desde la raíz de este repositorio lo siguiente.

```powershell
git status -sb
python -m http.server 8080 --bind 127.0.0.1
```

Abre [la portada local](http://127.0.0.1:8080/v11/?ensayo) para ver el vuelo o [el formulario en modo de ensayo](http://127.0.0.1:8080/v11/?ensayo#confirmar) para probar la asistencia. La primera visita se abre en español. Comprueba que se muestra **Modo de ensayo** antes de introducir datos ficticios. En la revisión final, el botón debe decir **Terminar ensayo**. El resultado debe indicar que no se ha enviado ni guardado ninguna respuesta. Detén el servidor con Ctrl+C.

El parámetro `?ensayo` solo afecta al formulario de la invitación. El juego publicado usa una clasificación compartida. Para probar partidas completas, usa el entorno local independiente del juego.

## Mapa del repositorio

| Si quieres cambiar… | Abre | Comprueba también |
| --- | --- | --- |
| Entrada y enlaces compartidos | [index.html](index.html) | Redirige a `v11/` conservando los parámetros y el fragmento. Mantén `.nojekyll`. |
| Idiomas | [language.js](v11/language.js) | Español inicial. El botón ES/EN guarda la elección en batres.language. Al cambiar una frase del HTML, actualiza su equivalente en el diccionario y comprueba ambos calendarios. |
| Textos, secciones y navegación | [v11/index.html](v11/index.html) | Conserva los identificadores, enlaces internos y etiquetas accesibles. |
| Colores, tipografía y composición | [base.css](v11/base.css), [themes/03.css](v11/themes/03.css), [fonts.css](v11/fonts.css) | El HTML activa `data-theme="03"` y `data-portada="isa"`. Las reglas específicas de esta versión están en `themes/03.css`. |
| Menú, cuenta atrás, confirmación y regalo | [boda.js](v11/boda.js) | Revisa la versión del script en el HTML y los textos que genera. |
| Galería y avance del programa | [comun.js](v11/comun.js) | El visor busca la foto grande al quitar `-sm` del nombre de la miniatura. |
| Transporte y aparcamiento | `#preguntas` y el programa en [v11/index.html](v11/index.html) | El ancla `#como-llegar` lleva a la dirección del castillo. Consérvala para los enlaces antiguos. |
| Color | `--accent` y `--ink` en [themes/03.css](v11/themes/03.css) | Un solo granate, `#702538`, y un solo azul, `#163d71`. Los SVG de `v11/art/`, el icono y `compartir.jpg` los llevan incrustados. |
| Despedida | `.farewell` en el HTML y en `themes/03.css`, [batres-noche.svg](v11/art/03/batres-noche.svg) y [ruta-03.js](v11/themes/ruta-03.js) | El avión recorta su silueta con una copia de `#silueta-avion`. La luna es `.farewell-moon`, aparte del dibujo, para que no se corte: a la izquierda de la torre en móvil y a la derecha del corazón desde 700 px. |
| Avión y corazón | [themes/vuelo-03.js](v11/themes/vuelo-03.js) y [avion.webp](v11/assets/avion.webp) | El dibujo se reutiliza junto a las iniciales y en el vuelo. Revisa también `#silueta-avion` y `.aeroplane`. |
| Fotos, dibujos y fuentes | [assets](v11/assets/), [art](v11/art/) y [fonts](v11/fonts/) dentro de `v11/` | Mantén proporciones, textos alternativos, licencias y versiones para móvil. |
| Calendario | [v11/isabel-y-patxi.ics](v11/isabel-y-patxi.ics) y [copia de la raíz](isabel-y-patxi.ics) | Las dos copias deben seguir siendo idénticas. El enlace va sin `download`: con ese atributo, el iPhone guarda el archivo en lugar de ofrecer añadir el evento. |
| Entrada al juego | `#juego-ramo` en [v11/index.html](v11/index.html) | El enlace relativo `../ramo/` y el QR ya están en uso. |

La carpeta [assets de la raíz](assets/) conserva recursos de versiones anteriores. Las imágenes de la invitación actual están en `v11/assets/`. Respeta las rutas relativas porque la publicación vive bajo `/boda-v3/`.

## Cambios que afectan a varios archivos

**Fecha y transporte.** La cuenta atrás lee `.hero-details time[datetime]`. La ceremonia es el 15 de mayo de 2027 a las 12:45 en Madrid, equivalente a las 10:45 UTC. Si cambia, revisa el título, las etiquetas sociales, la portada, `#celebracion`, `#como-llegar`, `#preguntas`, los campos y el resumen del formulario, y ambos calendarios. Conserva el `UID` del evento y actualiza `SEQUENCE` y `DTSTAMP` al modificarlo. La ida es a las 11:45 y las vueltas son a las 22:00 del sábado y a la 01:00 del domingo. Un cambio de opciones requiere coordinación con el servicio que valida las respuestas.

**Avión.** El original mide 1152 × 883 píxeles. La estela nace en la cola, en el punto (1136, 590). El recorte SVG impide que la línea roja atraviese el dibujo durante el giro. Al sustituirlo, actualiza las dos referencias en el HTML, el contorno y el origen de la transformación. La entrada automática se omite si hay un fragmento en la URL o el usuario solicita menos movimiento. En ese último caso, «Volver a ver el vuelo» muestra una imagen estática.

**Formulario.** [config.js](v11/config.js) contiene el destino del buzón y una clave pública. [ensayo.js](v11/ensayo.js) se carga antes de `boda.js` e intercepta el envío de prueba. En modo normal, el navegador cifra los datos y espera el acuse con el mismo identificador. Se ofrece una alternativa telefónica si falta la configuración o el cifrado. Los servicios de recogida y consulta se mantienen por separado. No subas respuestas, datos de prueba identificables, claves privadas ni credenciales.

**Juego.** [ramo/](ramo/) es la copia publicada. Si tienes las fuentes locales, edita `minijuego-ramo/public/` y genera la publicación desde ese proyecto. Un cambio manual en `ramo/` puede perderse al recompilar. `src/game.js` gestiona la partida, `draw.js` dibuja, `rules.js` contiene las reglas, `audio.js` controla el sonido, `board.js` conecta el Top 5 y `share.js` genera la tarjeta. Los cambios de reglas deben coincidir con los del servidor del marcador.

## Antes de publicar

1. Revisa el cambio con `git status -sb`, `git diff` y `git diff --check`. Si se ha modificado una imagen, una hoja de estilos o un script, actualiza su parámetro de versión en los lugares que lo cargan.
2. Prueba en vertical y horizontal, al menos en un móvil estrecho y un escritorio. Salta y repite el vuelo, abre el menú, amplía una foto y comprueba el calendario. Revisa que no haya errores en consola ni archivos ausentes. Prueba también en WebKit, el motor de Safari. Los iPhone que se quedan en iOS 15 no tienen `AbortSignal.timeout`, `color-mix()` ni `cqw`: usa `limite()` y deja una alternativa en CSS.
3. En modo de ensayo, prueba una negativa y una confirmación con acompañante y transportes distintos. Verifica que la pestaña Red no muestra ningún envío a `/confirmar`.
4. Si el propietario ha autorizado la publicación, confirma únicamente los archivos revisados y sube `main`. GitHub Pages actualiza la web y el juego. Los servicios de datos tienen despliegues independientes.
5. Comprueba el [enlace corto](https://patxiapoitasanz-oss.github.io/boda-v3/), el [ensayo publicado](https://patxiapoitasanz-oss.github.io/boda-v3/v11/?ensayo#confirmar) y el [juego](https://patxiapoitasanz-oss.github.io/boda-v3/ramo/). Si ves la entrega previa, revisa el despliegue y las versiones de los recursos antes de cambiar el código.

Para recuperar un cambio concreto, compara el archivo con la etiqueta anterior y prepara una corrección en un commit nuevo. Conserva los enlaces ya repartidos y el historial de entregas.
