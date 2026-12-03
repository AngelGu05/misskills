# Pestañas Modelos y Diagramas

Las dos están en `assets/plantilla-mcu.html` (buscar `const ESS=` y `const DIAG=`).

## Modelos: "el tema en N fórmulas"

El usuario lo pidió así: "una sección donde expliques de manera súper corta 6 modelos esenciales… explicar las fórmulas, el porqué son así, y que las demás fórmulas vienen despejadas de ahí". Pregúntale cuáles considera esenciales: él mismo los propuso. En MCU fueron ℓ = θr, ω = 2π/T = 2πf, v = ωr, a꜀ = v²/r, θ = θ₀ + ωt y (v_A − v_B)t = C.

```js
const ESS=[{n:3,b:3,f:'v = ω · r',name:'Rapidez del punto',
  dice:'qué significa, en una frase',
  porque:'por qué es así, en 2–3 frases, sin derivaciones largas',
  sale:[['ω = v / r','despejando ω'],['v = 2πr / T','cambiando ω por 2π/T']],   // lo que sale despejando o combinando
  ej:'un ejemplo numérico de una línea', care:'el error típico', gens:'conteo,disco'}];   // gens = "Practicar"
```

Arriba va un cuadro **"Cómo se conectan"**: cadenas cortas como `ℓ = θr → (÷ t) → v = ωr → (en v²/r) → a꜀ = ω²r`. El texto de la pestaña es corto a propósito; lo largo está en Teoría.

## Diagramas: armar el plan de resolución

El usuario pidió "ejercitar la mente de mis compañeros… elaborar un diagrama de los pasos para resolver ese problema… verificar si el diagrama está bien y explicar por qué". Eligió **mezclar tres formatos**, con un filtro arriba (Mezclado / Armar / Completar / Elegir):

| Formato | Qué hace el estudiante | Cómo se corrige |
|---|---|---|
| Armar el diagrama | Toca los pasos en orden (hay 2 que sobran); se arma la cadena 1 → 2 → 3 | Cada paso: ✓ con su porqué, ✗ "sobra" con el porqué del error, ↕ "fuera de orden: necesita antes…", y "Falta: …" |
| Completar huecos | 1 o 2 casillas vacías con una lista para elegir | El paso correcto, un paso falso (su porqué) o un paso correcto que va en otro lugar |
| Elegir el correcto | 3–4 diagramas completos, uno bien | Los incorrectos se generan solos: orden cambiado, un paso falso, un paso que falta |

Si hubo errores, al final se muestra un diagrama correcto con el porqué de cada paso.

```js
const DIAG=[{t:'Corredores que se reencuentran', m:'6', q:'enunciado corto, sin pedir cuentas',
  s:[{t:'Calcular la longitud de una vuelta: C = 2πr', d:[],  w:'por qué va ahí'},
     {t:'Plantear (v_A − v_B)·t = C',                 d:[0], w:'…'},     // d = índices que deben ir ANTES
     {t:'Despejar t = C / (v_A − v_B)',                d:[1], w:'…'}],
  x:[{t:'Plantear (v_A + v_B)·t = C', w:'La suma es para sentidos contrarios…'},  // pasos falsos con su porqué
     {t:'Igualar v_A·t = v_B·t',       w:'Eso solo se cumple en t = 0.'}]}];
```

- El orden se corrige por **dependencias** (`d`), no por un único orden: pasos independientes pueden ir en cualquier orden.
- Escribe `s` en un orden válido (cada dependencia con índice menor). `probar_secciones.js` lo revisa.
- Los pasos falsos son errores típicos reales del tema (fórmula equivocada, despeje al revés, unidades sin convertir, suponer algo que no se comparte).
- 3–4 pasos por ejercicio y unos 15 ejercicios, uno por tipo de problema de la hoja más algunos básicos.
- El estado global se llama `DGS` (no `DS`: `DS()` ya es la línea "Despeje" del núcleo).

## Comprobación

`node scripts/probar_secciones.js app.html` resuelve cada ejercicio en los tres formatos, bien y mal, y revisa que la corrección acierte.
