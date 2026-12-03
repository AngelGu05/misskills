# Escenas de la simulación

`drawScene(canvas, scene, prog)` dibuja el problema. `prog = null` es la vista previa (sin trayectoria), `0…1` es la animación y `1` el estado final. `animateScene` la reproduce en ~3.4 s.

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

- La trayectoria y los ejes están **a escala real**. Las piezas tienen un tamaño mínimo en píxeles para verse; la persona solo se dibuja sobre edificio, acantilado o puente cuando cabe a escala (`realP`). Si no, sale solo el edificio.
- La mano de quien lanza va **por encima de la cabeza** (`REACH = 1.1` de la estatura). Si la mano queda más alta, la persona se sube a una caja de madera.
- Si el lanzamiento sale **del suelo**, el cañón o la rampa van en una trinchera con sacos de arena, con la boca en el punto de lanzamiento. No dibujes piezas bajo tierra sin esa trinchera.
- El **dron avanza con el paquete** después de soltarlo (misma vₓ). Es la idea física de la escena.
- Cuando dos trayectorias salen del mismo punto, separa las etiquetas (`A`, `B`).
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
