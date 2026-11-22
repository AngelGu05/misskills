# Solución paso a paso

El usuario pidió: "antes de escribirlo escribas las fórmulas y después remplaces los valores… que vayas un poco más despacio". Cada solución sigue este orden.

## Piezas (en el script `core`)

| Pieza | Qué muestra |
|---|---|
| `DT('v<sub>0</sub> = 16 m/s','θ = 30°',…)` | Paso **Datos**: chips con lo que da el problema (siempre el primero) |
| `FM('y = y<sub>0</sub> + v<sub>0y</sub>t − ½gt²')` | Línea **Fórmula** (general, en color) |
| `DS('t = v<sub>0y</sub> / g')` | Línea **Despeje**, solo si hay que reacomodar |
| `RE('t = 8.0000 / 9.81')` | Línea **Reemplazo**: la misma fórmula con los números |
| `RS('t ≈ '+B('0.815 s'))` | Línea **Resultado**; `B()` enmarca las respuestas que pide el problema |
| `fr(fórmula, reemplazo, resultado, despeje?)` | Atajo: FM + (DS) + RE + RS |
| `quadSteps(A,B,C,'t')` | Cuadrática completa: fórmula general, A/B/C, B²−4AC, reemplazo y t₁, t₂ |
| `compStep(v0,θ,vx,vy)` | Descomposición de la velocidad (dos `fr`) |
| `S('Título del paso', html)` | Un paso; la numeración (1., 2., …) la pone la app |
| `XF, YF, VYF, VF, AF` | Fórmulas generales de tiro parabólico (cámbialas o agrega las del tema) |
| `half(t)` | `½(9.81)(t)²` para el reemplazo |
| `nf(x)` / `Pn(x)` | Número con hasta 4 decimales / entre paréntesis si es negativo |

## Reglas

- **Primero la fórmula general, después los números.** Nunca empieces un paso con números.
- **Reemplazo literal**: se ven `½(9.81)` y los paréntesis de los negativos, `(−8)²`, no la cuenta ya hecha.
- **Un paso, una idea.** Si un paso calcula dos cosas (rapidez y ángulo), sepáralo.
- **Cuadráticas**: plantea `y(t) = Y`, ordena a `At² + Bt + C = 0` (línea Despeje) y usa `quadSteps`. Luego di cuál raíz vale y por qué (negativa = antes del lanzamiento; dos positivas = sube y baja). Si C = 0, factoriza en vez de usar la fórmula.
- **Decimales intermedios**: 4 (`nf`); resultados como pide la hoja (`f(x,3)` tiempos, `f(x,2)` lo demás).
- **Notas** (`<p class="note">`) para interpretar: "Es negativa: ya desciende", "En la cima la rapidez no es cero".
- Las **pistas** no dan la respuesta: la 1 dice qué condición o modelo usar; la 2 deja la ecuación planteada.

## Comprobación

`scripts/verificar.js` busca `NaN`, `undefined`, `Infinity` y `null` en los pasos de 500 problemas al azar por tipo. Además revisa a ojo un problema de cada tipo (por ejemplo el texto de `steps` impreso sin etiquetas) para ver dobles paréntesis o signos raros como `((−19))` o `+ −`.
