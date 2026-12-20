# Escenas de la simulación

> Para MRUV, caída libre y cualquier tema nuevo, el nivel de animación esperado y el motor compartido están en `references/animaciones.md`. Este archivo describe las escenas de las plantillas de parabólico y MCU.

`drawScene(canvas, scene, prog)` dibuja el problema. `prog = null` es la vista previa (listo para lanzar, sin trayectoria), `0…1` es la animación y `1` el estado final. La línea de tiempo (`sceneTimeline`) tiene tres partes: **impulso** (t < 0: la persona echa el brazo atrás, la catapulta se tensa, la mecha se quema, la canica rueda por la mesa, el dron llega volando, el delfín sube desde el agua), **vuelo** (0 ≤ t ≤ t_max) y **después** (rebote con pérdida de energía, polvo, salpicadura y ondas).

## Ilustración detallada (lo que pidió el usuario: "más real, menos minimalista")

Capas de atrás hacia adelante, cada una con su propio paralaje respecto de la cámara (`cam(k)`: 0 = fija en pantalla, 1 = mundo):

1. Cielo con degradado y sol con resplandor (de noche en modo oscuro: luna y estrellas). Interior (`piso`): pared, zócalo, ventana y pizarrón.
2. Nubes que se mueven despacio.
3. Montañas lejanas con bruma y lomas con árboles; en `calle`, edificios de ciudad con ventanas; en `agua`, islas; en `arena`, el mar al fondo.
4. Mundo: cuadrícula tenue en el aire, suelo con textura (pasto que se mueve con el viento, olas, asfalto con acera, arena, piso de tablas), piezas con luz desde la derecha y sombras en el suelo.
5. Pantalla: números de los ejes con halo, reloj y leyenda.

- **Personas con proporciones reales** (`figure()`): cabeza ≈ 1/7.5 de la estatura, brazos y piernas con codo y rodilla (`ikJ`), ropa con sombra. `thrower()` hace el lanzamiento con impulso, `golfer()` el golpe de golf; si la pelota está en el suelo, patea. Las poses salen de fotogramas clave (`KF`).
- **Cámara** (`z`, `cx`, `cy`): empieza acercada al lanzamiento, sigue al objeto y termina mostrando toda la trayectoria (z = 1 en `prog = 1`). La pelota se dibuja casi del mismo tamaño en pantalla con cualquier zoom; el pasto escala con la escena para no tapar a la persona.
- **Medidas dibujadas**: ángulo θ con arco, h₀, H (aparece al pasar por la cima) y R (al caer) con flechas de cota. En la vista previa solo van los símbolos (θ, h₀), sin números, para no dar la respuesta.
- **Controles de video** (`animateScene`): reproducir/pausar/repetir, barra para moverse en el tiempo, velocidad ×0.25, ×0.5 y ×1, y el tiempo t. El estado vive en `canvas._anim`; `redrawScene` redibuja en `canvas._anim.prog`.

## Qué lleva `scene`

| Campo | Qué es |
|---|---|
| `paths:[{h0,vx,vy,t0?,tEnd?,label?}]` | Trayectorias (tiro parabólico). `t0` = sale más tarde (lanzamiento con retraso); `tEnd` = termina antes de tocar el suelo (choca con una pared, cae en un techo o un aro) |
| `marks:[{t,label,path?}]` | Puntos marcados (cima, t₁…) |
| `hline` | Línea punteada a una altura |
| `wall:{x,h}` | Pared de ladrillos |
| `roof:{x1,x2,h}` | Caseta de feria (techo a la altura h) |
| `target:{x,y}` + `meta` | Blanco: `'aro'` (baloncesto), `'caja'` (caja de cartón) o anillos de tiro |
| `cart:{x0,v,a,y}` | Carrito (MRU o MRUV); `y > 0` lleva canasta |
| `lanz` | Desde dónde sale: `persona`, `edificio`, `mesa`, `muro`, `acantilado` (`persona:true` para alguien en el borde), `puente`, `dron`, `catapulta`, `canon`, `cohetera`, `robot`, `nenufar` o `null` |
| `bola` | Qué vuela: `pelota`, `balon`, `basket`, `golf`, `rugby`, `canica`, `piedra`, `paquete`, `agua`, `cohete`, `delfin`, `rana`, `gato`, `saltamontes`, `clavadista`, `bala`, `confeti`, `llave` |
| `suelo` | `cesped`, `agua`, `calle`, `piso` (madera) o `arena` |

Se arma con `Object.assign({paths…}, deco(lanz, bola, suelo, {extra}))`. Elige `deco` **según la historia del enunciado**: si el texto dice "desde un puente", la escena tiene puente.

## Reglas de dibujo (aprendidas)

- La trayectoria y los ejes están **a escala real**. La persona mide 1.7 m a escala (mínimo 13 px); sobre edificio, acantilado o puente solo se dibuja si mide al menos 9 px (`realP`). Un "edificio" de menos de ~1.5 estaturas se dibuja como muro de ladrillos.
- La mano de quien lanza va **por encima de la cabeza** (`REACH = 1.1` de la estatura). Si la mano queda más alta, la persona se sube a una caja de madera.
- Si el lanzamiento sale **del suelo**, el cañón o la rampa van en una trinchera con sacos de arena, con la boca en el punto de lanzamiento. No dibujes piezas bajo tierra sin esa trinchera.
- El **dron avanza con el paquete** después de soltarlo (misma vₓ). Es la idea física de la escena.
- Cuando dos trayectorias salen del mismo punto, separa las etiquetas (`A`, `B`).
- La cota de R va debajo del suelo y los números del eje x más abajo todavía; la línea de la calle va entre los dos. No los encimes.
- Colores: usa los tokens del tema (`--c1…--c5`, `--ink`, `--surface`) o colores naturales que se vean en claro y oscuro. Revisa siempre las dos versiones.

## Temas que no son tiro parabólico

`pathInfo` supone tiro parabólico (`x = vx·t`, `y = h0 + vy·t − ½gt²`). Para otro tema, agrega un tipo de camino con sus propias funciones, por ejemplo `{fx:t=>…, fy:t=>…, te}`, y haz que `pathInfo` las use cuando existan. Después agrega piezas nuevas en `launcher()` (carro, plano inclinado, polea, resorte) y objetos nuevos en `ball()`. Conserva la foto estroboscópica (marcas cada décimo del recorrido), las flechas de velocidad y el reloj: son la parte que enseña.

## Revisión

`scripts/capturas.js` dibuja todos los generadores con todas sus historias en tres momentos y en claro y oscuro. Busca piezas encimadas, enterradas, gigantes o fuera del dibujo, y etiquetas encimadas.

## Escenas de MCU (plantilla de MCU)

`drawScene` elige según `scene.type`:

| `type` | Qué dibuja | Campos |
|---|---|---|
| `giro` (por defecto) | Vista superior: circunferencia, móviles con rastro, marcas cada décimo, flechas de v (cian) y a꜀ (naranja), reloj | `deco`, `movers:[{r, th0, w, lab, t0}]`, `T` (segundos simulados), `chord` (flecha Δr), `axes`, `lr` (etiqueta del radio), `body` (radio de la Tierra relativo) |
| `correa` | Dos poleas con correa abierta que avanza, marcas girando, flecha de v | `rA, rB, wA, T` |
| `salida` | Panel izquierdo: vista superior del giro hasta soltarse. Panel derecho: vista lateral de la caída con h, R y g | `r, h, R, v0, w, tf` |

`deco` cambia el fondo de la escena según la historia: `disco`, `vinilo`, `ventilador`, `rueda`, `noria`, `carrusel`, `pista` (carriles de tartán, uno por radio), `reloj` (con segundero), `tierra`, `plano`. Helpers: `G1(deco, movers, opciones)` y `M(r, th0, w, {lab, t0})`. Un móvil con `t0` espera quieto hasta ese instante ("A espera").

Las etiquetas de texto no deben encimarse con la otra vista: en `salida` la cota de h va rotada, junto a la línea divisoria.
