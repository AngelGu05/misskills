# Animaciones de cine (escenas y fondo)

Es lo que pidió el usuario después de ver las primeras escenas de MRUV: "están demasiado básicas", "pueden ser mucho mejor, no importa si después pesa el archivo". El nivel de las apps de **MRUV** y **caída libre** es el **mínimo** para cualquier app nueva. El tamaño del archivo no es un problema (≈300 KB está bien).

## Archivos

| Archivo | Qué es |
|---|---|
| `assets/animacion/motor-cine.js` | Motor compartido: ayudas de dibujo, dibujos vectoriales de objetos, controles de video, cámara lenta. Va **antes** de la escena del tema. |
| `assets/animacion/animacion.css` | Canvas del fondo, escenas de 440 px de alto (400 en celular) y estilo de la barra de controles. Va después del CSS del tema. |
| `assets/animacion/ejemplos/mruv-escena.js` | Escena horizontal (movimiento en línea recta, uno o dos móviles). |
| `assets/animacion/ejemplos/caida-libre-escena.js` | Escena vertical (edificio, torres, globo, lanzamientos hacia arriba). |
| `assets/animacion/ejemplos/*-fondo.js` | Fondos animados de cada app. |
| `scripts/escenas_animadas.js` | Dibuja todas las escenas en 3 momentos para revisarlas. |
| `scripts/video_escenas.js` | Graba un video demo para enseñárselo al usuario. |

Para un tema nuevo: copia el motor tal cual y escribe la escena del tema tomando como modelo el ejemplo más parecido (horizontal o vertical). Si el tema necesita un objeto nuevo, agrégalo al motor (`objKind` + su función `draw…`). Hazlo también en la copia de la skill.

## Cómo se arma (en el `build.py` de la app)

```python
# reemplaza las escenas de la plantilla por motor + escena del tema
region('const tfmt=','function drawMini(', R('motor-cine.js').strip()+'\n'+R('scene.js').strip()+'\n\n')
# CSS
i=T.index('</style>'); T=T[:i]+R('theme.css')+'\n'+R('animacion.css')+'\n'+T[i:]
# fondo: justo después del botón de tema (el canvas tiene que existir)
a="$('#themeBtn').onclick=()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');"
T=T.replace(a, a+'\n'+R('fondo.js').strip())
```

No insertes el fondo después del último `</script>`: el canvas todavía no existe ahí.

## El contrato de una escena

- `drawScene(cv, sc, prog)`: si `cv._sim` existe y es de esta escena, el tiempo sale de `cv._sim.t` (no de `prog`). Así funcionan la barra, la velocidad y la cámara lenta. Con `prog = null` dibuja la vista previa.
- `sc.T`: segundos simulados. El motor tarda `SIM_D = 6` s reales en reproducirlos a 1×.
- `sceneEvents(sc)`: calcula una vez (en `sc._ev`) los momentos importantes: encuentro, se detiene, llega al suelo, punto más alto, se cruzan…
- `sceneSlow(sc)`: devuelve `t => factor` (por ejemplo 0.3 cerca de cada evento) para la cámara lenta automática.
- `camMode(cv, sc)`: `'follow'` o `'all'`, según el botón 🎥 Seguir / 🗺️ Ver todo.
- **Todo depende solo de t**: partículas, humo, confeti y sacudidas salen de `hsh(semilla)` y del tiempo, nunca de `Math.random()` ni de un estado acumulado. Así, al mover la barra hacia atrás, se ve igual.
- `animateScene(cv, sc)` arranca la reproducción y crea la barra (↺, ❚❚/▶, barra de tiempo, 0.25×–2×, cámara). Con movimiento reducido salta al final.

## Lo que debe tener cada escena (lista de calidad)

1. **Ambiente según la historia**: calle con edificios, vía de tren con estación, espacio, pista de hielo, campo, interior, cielo con nubes y estrellas. Capas con paralaje. Elige el ambiente por el objeto o el texto del enunciado.
2. **Dibujos propios, no emojis**: carro, jeep, bus, camión, moto, bici, tren, cohete con llama, avión, persona corriendo (con piernas que se mueven), patinador, pelotas de cada deporte, flecha, bala. Las ruedas giran según la distancia recorrida. Un emoji solo queda como último recurso.
3. **Cámara que sigue** al objeto (y encuadra a los dos si hay dos), mirando un poco hacia adelante. Regla del mundo con números, y un **minimapa** o altímetro que marca qué parte se está viendo.
4. **Foto estroboscópica**: fantasmas o puntos cada cierto tiempo, para ver que el espacio entre ellos crece o se achica. Quítale los fantasmas a objetos largos como el tren: solo puntos.
5. **Efectos en cada evento**:
   - humo del escape y polvo al arrancar; marcas de frenado y humo de llantas al frenar;
   - llama del cohete; estela de movimiento y líneas de velocidad;
   - encuentro: destello, anillos, confeti, sacudida de cámara y cartel "¡Encuentro!";
   - al caer: el objeto se aplasta, polvo o salpicadura, grietas y "¡PUM!";
   - punto más alto: anillo con "v = 0"; fuegos artificiales si la historia lo pide.
6. **Vectores** v y a (o g) con halo, que crecen con su valor.
7. **HUD**: velocímetro (gauge), lectura de x o y, v y t, y una etiqueta de estado (ACELERA, FRENA, VELOCIDAD CONSTANTE, SUBE Y FRENA, BAJA Y ACELERA, EN EL SUELO…).
8. **Gráfica v–t en vivo** bajo la escena: se dibuja con el tiempo, con área sombreada (= Δx), un punto que brilla, una línea del evento y "pendiente = a = …".
9. **Personas y soportes que tengan sentido**: quien lanza mueve el brazo; un objeto que sale de una altura está sobre un edificio, una torre o un globo, nunca flotando.

## Fondo animado de la página

Canvas fijo `#fondoCv` detrás de todo, con un tema distinto para cada app: propón 3 o 4 ideas y deja que el usuario elija. Los de MRUV (corredores estroboscópicos que aceleran y frenan) y caída libre (lluvia con pelotas que caen cada vez más rápido) son el modelo. Reglas:
- 30 cuadros por segundo como máximo; se detiene con `document.hidden`.
- Con `prefers-reduced-motion`, dibuja un solo cuadro quieto.
- Un `MutationObserver` sobre `data-theme` lo redibuja al cambiar claro/oscuro. Usa colores suaves que no tapen el texto.
- La cantidad de figuras depende del tamaño de la pantalla, con un tope.

## Revisión

- `node scripts/escenas_animadas.js app.html <clave-tema> dark <carpeta>`, y lo mismo con `light`. La clave es la de `localStorage` del tema, por ejemplo `mruv-tema`. Debe decir "sin errores". Mira las imágenes: piezas encimadas, objetos flotando, etiquetas tapadas por el HUD, cosas cortadas en el borde.
- Prueba en celular (390 px de ancho): la barra de controles cabe y la escena se lee.
- `node scripts/video_escenas.js app.html <clave-tema> <salida> '[[0,0,"Título"],[3,1,"Otro"]]' 7000`. Pásalo a mp4 con ffmpeg, revisa unos cuadros y **envíale el video al usuario** para que vea las animaciones sin abrir la app.

## Errores ya vistos

- Las etiquetas de estado con fondo de acento llevan el texto en `K.bg`, no en negro fijo: con la tinta azul del estilo cuaderno, el negro no se leía.

- Un fondo con `body::before` no se ve en la plantilla, porque ese elemento mide 0 de alto. Usa el canvas.
- Los fantasmas del tren parecían más carros: van sin fantasmas.
- En "compara alturas", el segundo objeto flotaba: se agregaron torres.
- En el globo, el edificio no correspondía y el globo se cortaba: hay un modo globo con más altura.
- Las etiquetas de las marcas se encimaban con el HUD: hay que limitarlas a la zona libre.
