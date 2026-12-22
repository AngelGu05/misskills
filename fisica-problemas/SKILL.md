---
name: fisica-problemas
description: Convierte un tema de física de la escuela con problemas de cálculo (MCU, tiro parabólico, MRU, MRUV, caída libre, plano inclinado, dinámica, energía…) en una app web de práctica en español. Parte de la guía, la hoja de práctica y la clave del profesor (PDF o fotos) y arma problemas que se generan solos con datos nuevos y coinciden con la clave, con pistas, solución paso a paso explicada con palabras, simulación animada de cine (cámara que sigue, dibujos propios, efectos, controles de video y fondo animado), teoría por modelos, los modelos esenciales resumidos, la resolución de cada problema de la hoja de 2 o 3 formas, ejercicios de armar diagramas de resolución, problemas extra inventados, calculadora y notas. Después la publica en GitHub y Vercel (y en claude.ai si el usuario quiere) y prepara el archivo para el Aula de Ciencias. Úsala siempre que el usuario quiera practicar o estudiar problemas de física con números, pase una guía, práctica o clave de física, o pida "hazme una app para practicar problemas", "que expliques cómo resolverlos de varias formas", "problemas infinitos de física" o "una app como la de MCU / movimiento parabólico", aunque no diga "skill de física". Para temas de biología o procesos sin cálculos usa escuela-ciencias.
---

# Skill de física: problemas

Convierte la guía, la hoja de práctica y la clave de un tema de física en una **app de práctica de problemas**. Hay dos apps hechas con esta receta:

- **Movimiento Parabólico** (`assets/plantilla.html`): 6 pestañas, papel milimetrado y **escenas ilustradas** (cielo, montañas, personas con proporciones reales, cámara que sigue al objeto, medidas dibujadas y controles de video). Úsala como base de las escenas.
- **Movimiento Circular Uniforme** (`assets/plantilla-mcu.html`): la más completa, **úsala como base por defecto**. Tiene 6 pestañas, el diseño "Órbita" y todo lo que el usuario fue pidiendo.

| Pestaña | Qué tiene |
|---|---|
| **Resumen** | La guía en ~12 ideas, tarjetas de repaso que se voltean y un laboratorio con controles y gráficas en vivo |
| **Modelos** | Los N modelos esenciales (en MCU, 6): qué dicen, por qué son así y qué fórmulas salen despejando |
| **Teoría** | Una ficha por modelo: fórmulas, cuándo usarlo, cómo, ejemplo resuelto, "Cuidado" y pregunta rápida; "¿Qué modelo uso?" |
| **Practicar** (abre aquí) | Bloques I–IV con problemas sin límite; Conceptos y gráficas; Mis errores; **Desarrollo** (preguntas para responder por escrito); los problemas de la hoja con sus datos exactos; los problemas extra |
| **Resolución** | Cada problema de la hoja (y los extra) resuelto de 2 o 3 formas, con datos, incógnitas, qué significa cada letra y cada operación explicada con palabras |
| **Diagramas** | Ejercicios de armar el plan de resolución (ordenar pasos, completar huecos o elegir el diagrama correcto) con la explicación de cada paso |

El usuario es un estudiante de secundaria (10.º grado, Panamá) que la usa con sus compañeros y escribe en español informal. Respóndele en español claro, sin jerga técnica. Si aparece un término como "commit", "deploy" o "repo", explícalo en una frase.

## Principios (por qué importan)

- **Pregunta SIEMPRE antes de construir.** El usuario lo pidió varias veces ("recuerda hacerme preguntas de cómo quiero la página, antes de empezar"). Aunque solo mande los documentos, no escribas código hasta haber hecho las preguntas de la Fase 2 con la herramienta de preguntas (opciones y una recomendada): cuántas apps, diseño, publicación, nombre del repo y problemas extra. No supongas el diseño. Pregunta también antes de cada sección nueva grande.
- **Siempre lleva preguntas de desarrollo.** El usuario las pidió para estudiar las pruebas escritas: ~10–12 preguntas que se responden con una explicación, con respuesta modelo y una lista de ideas clave para autoevaluarse. Van en Practicar aunque no las mencione. Ver `references/desarrollo.md`.
- **Los problemas de la hoja deben dar exactamente los resultados de la clave.** Cada problema entra en `PRACTICA` con sus datos exactos y se comprueba con `scripts/verificar.js`. Si algo no coincide, el error está en tu generador.
- **Explica con palabras, para quien no entiende.** Sus compañeros no entendían las soluciones solo con fórmulas. Cada paso dice qué se hace y por qué. Cada operación se nombra ("pasamos multiplicando", "sacamos factor común", "restamos los arcos ya que…"). Cada fórmula despejada o combinada dice de dónde sale. Ver `references/soluciones.md` y `references/resolucion.md`.
- **Incógnitas claras.** Las preguntas empiezan con un verbo (Calcula, Determina, Deduce, Explica) bajo "Qué te piden". En Resolución van los cuadros Datos, Incógnitas y **"Qué significa cada letra"**: nunca uses una letra (como C) sin definirla.
- **Cada forma de resolver se entiende sola.** Nada de "igual que en la forma A".
- **Sin referencias a los documentos ni personales.** En la app no van nombres de profesores ni del colegio, ni frases como "según la guía", "ejemplo 3 de la guía", "sección 9", "la de la clave", "la hoja", "problemas de clase", "tu guía". Revisa con `scripts/revisar_texto.js` y busca además esas frases a mano.
- **Preguntas concretas, como las de la guía.** Problemas con números en el estilo de la hoja; las de concepto van aparte y son directas.
- **Más problemas que los de la hoja.** Cada tipo de problema de la guía es un generador con varias historias, más tipos inventados con situaciones cotidianas. Si el usuario lo pide, también **problemas extra** con datos fijos y su propio enunciado (vida diaria, Panamá).
- **Sin gamificación de progreso.** Nada de rachas, XP, niveles ni pestaña Progreso. Sí se quedan el confeti al acertar, el temblor al fallar y "Mis errores".
- **Comprobar antes de decir que funciona.** Corre `verificar.js`, `probar_secciones.js`, `capturas.js` y `revisar_texto.js`, y mira las capturas. Si algo no lo pudiste ver (por ejemplo la página de Vercel), dilo.

## Flujo de trabajo

### Fase 1: Leer el material

1. Busca la skill y el material: si el usuario dice "la última skill que creé", está en su repo `misskills` (y en el historial de sesiones).
2. Lee la guía, la práctica y la clave completas. Anota:
   - **Modelos y fórmulas**, con la notación de la guía. Anota también cuáles son "esenciales" y cuáles salen despejando.
   - **Convenciones**: valor de g, ejes, signos (antihorario positivo, Ω = |ω|), redondeo.
   - **Cada problema de la hoja**: datos exactos, qué pide y la **respuesta oficial** → `practica-esperada.json`.
   - **La clave detallada**: su método es la "Forma A" de la Resolución.
   - **Ejemplos resueltos de la guía** (para Teoría) y **errores comunes** (para preguntas de concepto y "Cuidado").
3. Agrupa los problemas en **bloques** I–IV de dificultad, como la hoja.

### Fase 2: Preguntar

Resume en el chat qué tendrá la app y pregunta con opciones (marca una como recomendada):

- **Dónde va cada sección** (pestaña propia, dentro de otra…).
- **Diseño**: el preferido es **Cuaderno con separadores** (`assets/estilo-cuaderno.css`, el de MRUV y caída libre): hoja cuadriculada tenue, títulos en serif Fraunces (la palabra de color en cursiva), cada bloque con una **pestaña de color** arriba como separador de cuaderno, tarjetas con esquina recta donde va la pestaña, barra de abajo redondeada y modo oscuro de "hoja oscura". Va **encima** de `assets/estilo-minimal.css` (que pone la base) y necesita la fuente Fraunces en el `<link>` de Google Fonts. Cada app lleva su propio tono de papel y tinta: MRUV papel crema `#f4f1ea` y tinta azul `#2b59c3`; caída libre papel gris-azulado `#ecf1f2` y tinta verde azulada `#0f6e7e`. El usuario encontró que el Minimal puro (Inter, lima, etiquetas en mayúsculas, todo igual) "se ve demasiado IA": no lo uses solo. **El modo claro nunca es blanco puro.** Si pide algo distinto, propón 3 estilos con capturas sobre la app real (no maquetas). Otras opciones: Órbita, papel milimetrado (parabólico), constelación (`scripts/estilo_constelacion.py`).
- **Cuántas apps** si los documentos traen dos temas (por ejemplo MRUV y caída libre): una app por tema o una sola.
- **Problemas extra**: si quiere 10 problemas extra inventados.
- **Fondo animado**: propón 3 o 4 ideas de fondo con el tema (por ejemplo corredores estroboscópicos para MRUV o lluvia para caída libre), distintas en cada app, y que elija.
- **Publicación**: GitHub + Vercel, Aula de Ciencias, claude.ai. Si es GitHub, pídele el **nombre del repo** y pásale ya el enlace para crearlo (`references/publicar.md`).
- **Nivel de detalle** de las explicaciones y **qué modelos** considera esenciales.

Si el usuario ya dijo exactamente lo que quiere, no repitas preguntas.

### Fase 3: Construir la app

Parte de `assets/plantilla-mcu.html` y cambia el contenido del tema. Lee `references/arquitectura.md` para saber qué reemplazar y qué conservar, `references/escenas.md` para las escenas y **`references/animaciones.md`** para el nivel de animación que se espera.

1. **Núcleo** (`<script id="core">`): funciones del modelo, `BLOCKS`, generadores (`gen`), `PRACTICA`, `EXTRA`, `MCQ` y `GRAPHS`. Los pasos de cada solución llevan su párrafo `sexp` con palabras (`references/soluciones.md`).
2. **Escenas**: una por tipo de situación, según la historia del enunciado. Usa siempre el motor `assets/animacion/motor-cine.js` y toma como modelo las escenas de `assets/animacion/ejemplos/`: ambiente según la historia, dibujos propios, cámara que sigue, efectos en cada evento, HUD, gráfica en vivo, controles y cámara lenta. Agrega el fondo animado que eligió el usuario. Que no queden básicas: el tamaño del archivo no importa.
3. **Resumen, Teoría, Modelos** (`ESS`), **Resolución** (`RESOL`) y **Diagramas** (`DIAG`): ver `references/resolucion.md` y `references/modelos-y-diagramas.md`.
4. **Desarrollo** (`DESA` y `renderDesa`): ver `references/desarrollo.md`. La plantilla todavía no lo trae: agrégalo siempre.
5. Calculadora en el modo de ángulo que use el tema (RAD para MCU) y conversor de unidades si el tema lo pide.

Cantidades orientativas: 15–20 generadores con 2–4 historias cada uno, todos los problemas de la hoja, ~30 preguntas de concepto, una ficha de Teoría por modelo (8–10), 5–6 modelos esenciales, 2–3 formas por problema en Resolución, ~15 ejercicios de diagramas, ~14 tarjetas de repaso, 10–12 preguntas de desarrollo y 10 problemas extra si los pide.

Antes de entregar:
- `node scripts/verificar.js app.html practica-esperada.json`: la hoja coincide con la clave y los generadores no dan problemas.
- `node scripts/probar_secciones.js app.html`: pestañas, problemas fijos y extra, Resolución y Diagramas.
- Abre una pregunta de Desarrollo en el navegador: escribe, "Ver respuesta modelo", marca ideas y "Listo".
- `node scripts/escenas_animadas.js app.html <clave-tema> dark|light <carpeta>`: todas las escenas en 3 momentos, sin errores. Prueba también en celular (390 px).
- `node scripts/video_escenas.js …`: graba un video de las animaciones, pásalo a mp4 y envíaselo al usuario.
- `node scripts/capturas.js app.html <carpeta>`: mira las escenas (claro y oscuro) y el recorrido en el celular. Corrige piezas encimadas o fuera de escala.
- Debajo de "Problemas sin límite" no va ninguna frase (el usuario pidió quitar "Cada problema se genera con datos nuevos: nunca se acaban."); las plantillas ya no la traen.
- `node scripts/revisar_texto.js app.html "Apellido" "Colegio"` y una búsqueda de "guía", "clave", "hoja", "de clase": nada que aluda a los documentos.

### Fase 4: Publicar

Pasos y lecciones en `references/publicar.md`:

1. **GitHub**: el usuario crea el repo vacío; tú lo conectas con `add_repo` y subes `app.html`, `scripts/build.sh`, `vercel.json`, `.gitignore`, `README.md`, `CLAUDE.md` (de `assets/repo/`) y `scripts/practica-esperada.json`.
2. **Vercel**: el usuario lo importa; después cada push a `main` se publica solo.
3. **Aula de Ciencias**: `bash scripts/archivo_aula.sh app.html <tema>-aula.html` y envíaselo **después de cada cambio**, recordándole que lo vuelva a subir.
4. **claude.ai** (solo si lo pide): Artifact con `capabilities: {db: {}, user: {}}`.

Después de cada cambio posterior: verifica, haz commit y push a `main`, genera el archivo del Aula y envíaselo.

## Formato de las respuestas en el chat

- Encabezados, listas y tablas cortas; párrafos breves.
- Al terminar un cambio, resume qué cambió (con un ejemplo de "antes → ahora" si es texto), dónde verlo, qué comprobaste con números ("los 15 problemas coinciden con la clave", "16 ejercicios × 3 formatos se corrigen bien") y qué no pudiste verificar.
- Los enlaces de repositorio y de páginas van como URLs completas.
