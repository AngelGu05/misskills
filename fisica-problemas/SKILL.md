---
name: fisica-problemas
description: Convierte un tema de física de la escuela con problemas de cálculo (tiro parabólico, MRU, MRUV, caída libre, plano inclinado, dinámica, energía…) en una app web de práctica en español. Parte de la guía y la hoja de práctica del profesor (PDF o fotos) y arma problemas que se generan solos con datos nuevos, comprobados contra la hoja de respuestas, con pistas, solución paso a paso (datos → fórmula → despeje → reemplazo → resultado), simulación animada con el escenario de cada problema, teoría por modelos, resumen de la guía, calculadora y hoja de planteamiento. Después la publica en claude.ai, GitHub y Vercel y prepara el archivo para el Aula de Ciencias. Úsala siempre que el usuario quiera practicar o estudiar problemas de física con números, pase una guía o práctica de física, o pida "hazme una app para practicar problemas", "que me explique cómo resolverlos paso a paso", "problemas infinitos de física" o "una app como la de movimiento parabólico", aunque no diga "skill de física". Para temas de biología o procesos sin cálculos usa escuela-ciencias.
---

# Skill de física: problemas

Convierte la guía y la hoja de práctica de un tema de física en una **app de práctica de problemas** como "Movimiento Parabólico" (la primera que se hizo con esta receta):

1. **Practicar**: problemas sin límite que se generan con datos nuevos, más los problemas exactos de la hoja del profesor.
2. **Teoría**: los modelos del tema, cuándo y cómo usar cada uno, con un ejemplo resuelto y una pregunta rápida.
3. **Resumen**: la guía en tarjetas, tarjetas de repaso que se voltean y un laboratorio interactivo.
4. **Publicación** en claude.ai, GitHub y Vercel, y el archivo para subir al Aula de Ciencias del usuario.

El usuario es un estudiante de secundaria (10.º grado, Panamá) que escribe en español informal. Respóndele en español claro, sin jerga técnica. Si aparece un término como "commit", "deploy" o "repo", explícalo en una frase.

## Principios (por qué importan)

- **Los problemas de la hoja deben dar exactamente los resultados del profesor.** Es lo primero que el estudiante va a comparar. Cada problema de la hoja entra en `PRACTICA` con sus datos exactos y se comprueba con `scripts/verificar.js` contra la hoja de respuestas. Si algo no coincide, el error está en tu generador, no en la hoja: revisa redondeos, g = 9.81 y la raíz elegida.
- **Preguntas concretas, como las de la guía.** El usuario probó una práctica de conceptos "rebuscados" y no le gustó: quiere problemas con números, en el estilo de la hoja. Las preguntas de concepto van aparte (Conceptos y gráficas) y son directas.
- **Más problemas que los de la hoja, y algunos inventados.** El usuario lo pidió así. Cada tipo de problema de la guía se vuelve un generador con varias historias (contextos), y se agregan tipos nuevos que usan los mismos modelos con situaciones cotidianas (dron, puente, aro de baloncesto, carrito…).
- **La solución va despacio.** Siempre: **Datos** → **Fórmula** general → **Despeje** (si hace falta) → **Reemplazo** con los números (por ejemplo `½(9.81)(0.82)²`, no `4.905·0.67`) → **Resultado**. Las cuadráticas se resuelven completas: fórmula general, A, B, C, discriminante y las dos raíces, diciendo cuál se usa y por qué. Detalle en `references/soluciones.md`.
- **Sin gamificación de progreso.** El usuario quitó a propósito las rachas, el reto del día, los XP, los niveles y la pestaña Progreso. No los vuelvas a poner. Sí se quedan el confeti al acertar, el temblor al fallar y "Mis errores".
- **Fiel a la guía, sin referencias personales en la app.** El contenido de Resumen y Teoría sale de la guía; usa sus convenciones (por ejemplo g = 9.81 m/s², +y hacia arriba, ángulos en grados). En la app **nunca** pongas nombres de profesores ni del colegio ("Prof.", "Docente", "Lic."): solo "Basado en la guía y la práctica de <tema> de Física 10.º". Revisa con `scripts/revisar_texto.js`.
- **Comprobar antes de decir que funciona.** Sintaxis, hoja del profesor, 500 problemas al azar por tipo sin `NaN`/`undefined`, capturas de todas las escenas en claro y oscuro, y un recorrido en el celular. Si algo no lo pudiste ver (por ejemplo la página de Vercel, que este entorno no abre), dilo.

## Flujo de trabajo

### Fase 1: Leer el material

1. Lee la guía y la práctica completas (PDF con la herramienta de lectura; fotos con la vista). Anota:
   - **Modelos y fórmulas** del tema, con la notación de la guía.
   - **Convenciones**: valor de g, ejes, signos, redondeo (por ejemplo "tiempos con 3 decimales, lo demás con 2").
   - **Cada problema de la hoja**: datos exactos, qué pide y la **respuesta oficial**. Guárdalas en `practica-esperada.json` (formato en `references/arquitectura.md`).
   - **Ejemplos resueltos de la guía**: sirven para los ejemplos de Teoría.
   - **Errores comunes** que menciona la guía: se vuelven preguntas de concepto y avisos de "Cuidado".
2. Agrupa los problemas en **bloques** de dificultad, como los de la hoja (en tiro parabólico: I componentes y movimiento completo, II alturas distintas, III obstáculos y datos desconocidos, IV retos).
3. Si el tema no es tiro parabólico, decide qué escenas hacen falta (un carro en MRU, un plano inclinado, una polea…) y revisa `references/escenas.md`.

### Fase 2: Proponer y preguntar lo mínimo

Resume en el chat qué tendrá la app (bloques, tipos de problema, cuáles son inventados, modelos de Teoría) y pregunta solo lo que cambie el resultado, por ejemplo si quiere algún contexto en particular. Si el usuario ya dijo "hazla como la de parabólico", no preguntes: construye.

### Fase 3: Construir la app

Parte de `assets/plantilla.html` (la app de Movimiento Parabólico, completa y probada) y cambia solo el contenido del tema. Lee `references/arquitectura.md` para saber qué reemplazar y qué conservar.

| Pestaña | Qué tiene |
|---|---|
| **Practicar** (abre aquí) | Bloques I–IV con problemas sin límite; "Conceptos y gráficas"; "Mis errores" (repite los tipos donde falló); los problemas de la hoja con sus datos exactos. Cada problema: enunciado, escena dibujada, casillas de respuesta, 2 pistas y luego la solución, 2 intentos, tolerancia por redondeo y aviso de signo. Al terminar: solución paso a paso y "Ver simulación". Botón flotante **Calculadora y notas**. |
| **Teoría** | "¿Qué modelo uso?" (pregunta → modelo y condición) y una ficha por modelo: fórmulas, qué describe, úsalo cuando, cómo usarlo, ejemplo resuelto de la guía, "Cuidado", pregunta rápida "Comprueba" y "Practicar este modelo". Las fichas se despliegan. |
| **Resumen** | Tarjetas de repaso que se voltean, la guía en ~10 ideas y un laboratorio con controles deslizantes y gráficas en vivo. |

Diseño que el usuario pidió y aprobó (ya está en la plantilla):

- **Fondo claro tipo papel milimetrado** con dibujos del tema (trayectorias, fórmulas) y modo oscuro automático.
- **Tarjetas con color**, una por bloque (azul, morado, verde, frambuesa, ámbar), no blancas. Lo dijo: "veo mucho blanco".
- **Interactivo**: confeti al acertar, temblor al fallar, tarjetas que se voltean, fichas que se despliegan.
- **Escenas dibujadas según la historia** del problema (edificio con persona en el balcón, mesa, acantilado, dron, catapulta, aro…), con el objeto girando, sombra, marcas a intervalos iguales, flechas de vₓ y vᵧ y polvo o salpicadura al caer. Pidió "que lo dibujes" y luego "mejora un poco más los dibujos".
- El **nombre de la app es el nombre del tema** ("Movimiento Parabólico"), no un nombre inventado.
- Variante opcional que le gustó pero no adoptó: `scripts/estilo_constelacion.py` (oscuro, estrellas, acento amarillo). Úsala solo si la pide.

Cantidades orientativas: 15–20 tipos de problema (generadores) con 2–4 historias cada uno, todos los problemas de la hoja, ~30 preguntas de concepto, una ficha de Teoría por modelo (7–9) y ~14 tarjetas de repaso.

Antes de entregar:
- `node scripts/verificar.js app.html practica-esperada.json` → hoja del profesor exacta y 0 generadores con problemas.
- `node scripts/capturas.js app.html <carpeta>` → mira las imágenes de todas las escenas (antes, mitad y final; claro y oscuro) y el recorrido en el celular. Corrige piezas encimadas, enterradas o fuera de escala.
- `node scripts/revisar_texto.js app.html` → 0 coincidencias.

### Fase 4: Publicar

Pasos y detalles en `references/publicar.md`:

1. **claude.ai**: publica `app.html` como Artifact con `capabilities: {db: {}, user: {}}` (el progreso de "Mis errores" se guarda en la cuenta).
2. **GitHub**: este entorno no puede crear repositorios. Pide al usuario que lo cree vacío (te da el enlace `github.com/new?name=<repo>&visibility=private`), conéctalo con `add_repo` y sube. Copia `assets/repo/` (build.sh con Vercel Web Analytics, vercel.json, .gitignore) y escribe README y CLAUDE.md.
3. **Vercel**: el usuario importa el repo en vercel.com/new y activa Analytics; después haz un commit vacío para republicar. Comprueba el despliegue con `gh api repos/<owner>/<repo>/commits/main/status`.
4. **Aula de Ciencias**: genera el archivo con `scripts/archivo_aula.sh app.html <tema>-aula.html` y envíaselo. Explica que el Aula guarda una copia: **hay que volver a subirlo después de cada cambio** (Panel → Lecciones → editar → Elegir archivo), y que ahí "Mis errores" y las notas no se guardan.

Después de cada cambio posterior: publica el Artifact con su `url`, haz commit y push (Vercel despliega solo) y, si el usuario usa el Aula, mándale el archivo nuevo.

## Formato de las respuestas en el chat

- Usa encabezados, listas y tablas cortas; párrafos breves.
- Al terminar un cambio, resume qué cambió, dónde verlo, qué comprobaste (con números: "los 12 problemas de la hoja coinciden") y qué no pudiste verificar.
- Los enlaces de repositorio y de páginas van como URLs completas.
