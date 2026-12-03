# Pestaña Resolución: cada problema de 2 o 3 formas

El usuario la pidió para sus compañeros: "una sección donde te enseñe la resolución y explicación de los problemas, entre dos o tres formas de resolverlos, según los modelos de la guía". Después pidió "más palabras", "explicar de dónde vienen los modelos si han sido despejados" y "que quede claro cuáles son las incógnitas". La versión final está en `assets/plantilla-mcu.html` (buscar `const RESOL=`).

## Qué muestra cada problema

1. Enunciado y **"Qué te piden"**: las preguntas, todas empezando con un verbo (Calcula, Determina, Deduce, Explica). Salen de `pr.text` y `pr.ask` del generador, con los datos de la hoja.
2. **Datos** e **Incógnitas** en dos cuadros con chips.
3. **"Qué significa cada letra"**: una lista con cada símbolo y su significado. El usuario no entendió qué era C en un problema; desde entonces cada problema define todas sus letras (C = longitud de la pista, k = vueltas de diferencia, τ = instante en que arranca A…).
4. Modelos de la guía que usa (enlaces a Teoría).
5. Pestañitas **Forma A / B / C**. Cada forma tiene:
   - "Cuándo conviene" (`when`), con su etiqueta (Despeje, Sustitución, Igualación, Razones, Gráficas, Etapas, Proporción…).
   - Pasos numerados. Cada paso: título, un párrafo con **qué hacemos y por qué**, y las operaciones **una por renglón con su explicación en palabras**.
   - "¿Qué significa?" después de los resultados importantes.
   - Comprobación al final.
6. "¿Cuál elegir?" (`cmp`): una línea que compara las formas.
7. Botones "Resolver este problema" (abre el reproductor con los datos exactos) y "Practicar problemas parecidos" (el generador).

Desde Practicar, al terminar un problema de la hoja aparece **"Otras formas de resolverlo"**, que abre `#resolucion-N` con ese problema desplegado.

## Formato de los datos

```js
const W=(op,m)=>`<div class="wk"><p>${op}</p>${m?`<div class="eq">${m}</div>`:''}</div>`;   // operación con palabras
const MEAN=t=>`<p class="mean"><b>¿Qué significa?</b> ${t}</p>`;
const RESOL=[
 {n:12, sym:[['C','longitud de la pista: lo que mide una vuelta completa (no se conoce)'], …],
  datos:['v_A = 4.00 m/s', …], inc:['v_B','C y r', …], models:['m8'], tags:['Igualación','Sistema'],
  cmp:'A iguala las dos expresiones de C; B suma y resta; C divide para eliminar C.',
  ms:[{name:'Forma A · Igualación', tag:'Igualación', when:'…',
       steps:[['Igualar','Las dos expresiones valen C: las igualamos y C desaparece…',
               W('Igualamos y ponemos v_A = 4:','60 (4 − v_B) = 20 (4 + v_B)')
              +W('Multiplicamos (propiedad distributiva):','240 − 60 v_B = 80 + 20 v_B')
              +W('Pasamos las v_B a la derecha (sumando 60 v_B) y los números a la izquierda (restando 80):','240 − 80 = 20 v_B + 60 v_B')
              +W('Dividimos entre 80:','v_B = 2')+RS(`v_B = ${B('2.00 m/s')}`)]],
       check:'120/(4 − 2) = 60 s y 120/(4 + 2) = 20 s. ✓'}]}
];
```

- `SUB()` convierte `v_A`, `a_cP` en subíndices al mostrar. Escribe las letras con guion bajo en `RESOL`; no pongas guiones bajos en clases ni atributos HTML de esos textos.
- Los problemas extra se agregan con `RESOL.push({n:16,…})` y aparecen bajo un título "Problemas extras" (`n > 15`, numerados E1, E2…).

## Reglas de redacción (lo que el usuario pidió)

- **Cada forma se entiende sola.** Nunca "igual que en la forma A": define sus letras y calcula lo que necesita, aunque se repita.
- **Cada operación con palabras**: "r está dividiendo; lo pasamos al otro lado multiplicando", "Sacamos 20 como factor común", "Restamos los arcos ya que, cuando A alcanza a B, A recorrió lo mismo que B más una vuelta", "Igualamos las posiciones para encontrar cuándo están en el mismo punto".
- **De dónde sale cada fórmula** cuando no es un modelo básico: el despeje paso a paso, o la combinación (`v₀² = R²g/(2h)` sale de sustituir `t_f` en `v₀ = R/t_f` y elevar al cuadrado).
- Fórmula general primero, números después (igual que `soluciones.md`).
- **Sin referencias a los documentos**: nada de "según la guía", "la de la clave", "sección 9", "ejemplo 3 de la guía", "problemas de clase", "hoja del profesor". Escribe "la más directa", "el método clásico".
- Los resultados de la Forma A coinciden con la clave; las otras formas llegan a lo mismo y lo dicen en la comprobación.

## Comprobación

`node scripts/probar_secciones.js app.html` abre los problemas y todas sus formas y busca `undefined`, `NaN` o `${` sin reemplazar. Revisa además a ojo un problema de cada bloque en el celular.
