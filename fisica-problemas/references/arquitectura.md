# Arquitectura de la app (plantilla)

`assets/plantilla.html` es un solo archivo, sin `<!doctype>`, `<html>`, `<head>` ni `<body>`: el Artifact de claude.ai y `build.sh` agregan ese esqueleto. Tiene dos `<script>`:

1. `<script id="core">`: física, generadores y datos. **No toca la página**, así `scripts/verificar.js` lo puede cargar en Node. Mantén el `id="core"` y no uses `document` ni `window` dentro.
2. El segundo script: interfaz (pestañas, reproductor de problemas, dibujo, teoría, calculadora).

## Qué cambiar para un tema nuevo

| Dónde (buscar) | Qué es | Qué hacer |
|---|---|---|
| `<title>` y `.brand` | Nombre de la app | Nombre del tema ("Caída Libre", "MRU"…) |
| `const KEY=` | Clave de guardado en el navegador | Una por app (`'caida-libre-v1'`) |
| Inicio de core, antes de `/* texto */`: `g`, `hg`, `comps`, `quad`, `yAt`, `tGround`, `tAtY` | Funciones del modelo | Agrega las del tema; conserva `quad` |
| `BLOCKS` | Nombres de los bloques I–IV | Los del tema |
| `gen({id:…})` (todos) | Generadores de problemas | Reescríbelos (ver abajo) |
| `PRACTICA` | Problemas exactos de la hoja | Uno por problema, con sus datos |
| `MCQ` | Preguntas de concepto | ~30, directas, con explicación |
| `GRAPHS`, `SHAPES` | Ejercicio "¿qué gráfica es?" | Gráficas del tema (x–t, v–t, a–t…) |
| `renderAprender` (lista `L(...)`) | Resumen de la guía | Las ideas de la guía, en su orden |
| `CARDS` | Tarjetas de repaso | ~14 pregunta → respuesta |
| `drawLab` y los controles `#sV #sT #sH` | Laboratorio del Resumen | Adáptalo o quítalo si el tema no tiene trayectoria |
| `DECIDE`, `MODELS` | Teoría | Una ficha por modelo (ver abajo) |
| `TEMPLATE` (notas) | Plantilla del método | Los pasos del método de la guía |
| `.credit` | Pie | "Basado en la guía y la práctica de <tema> de Física 10.º…" |
| `drawScene` → `launcher()` y `ball()` | Escenas | Agrega piezas si el tema las necesita (`references/escenas.md`) |

No cambies: reproductor de problemas (`renderProb`, pistas, intentos, `checkNum`), calculadora y notas, confeti y temblor, colores por bloque, pestañas, guardado (`save`, `initRemote`).

## Generadores

```js
gen({id:'balcon',block:2,name:'Lanzamiento oblicuo desde altura',make(p){
  p=Object.assign({h0:rr(5,25,0.5),v0:rr(10,22,0.5),th:rr(20,55,1),ctx:ri(3)},p); // datos al azar; p fija datos (PRACTICA)
  // ...cálculos...
  return {
    text:'enunciado (según p.ctx)', ask:['pregunta 1','pregunta 2'],
    fields:[F('t','t<sub>impacto</sub>','s',t,3), F('R','Alcance R','m',R,2), C('dir','¿Asciende o desciende?',['Asciende','Desciende'],1)],
    hints:['pista 1: qué condición o modelo usar','pista 2: la ecuación ya planteada'],
    steps:[DT(...), compStep(...), S('Título',FM(...)+DS(...)+RE(...)+RS(...)) /* ver soluciones.md */],
    scene:Object.assign({paths:[{h0:p.h0,vx,vy}],marks:[{t:tc,label:'cima'}]},[deco('edificio','pelota','calle'),…][p.ctx])
  };
}});
```

- `rr(min,max,paso)`, `ri(n)`, `pick(arr)` usan el azar con semilla `rnd`: no uses `Math.random` dentro de `make`.
- `F(clave, etiqueta, unidad, respuesta, decimales, {signed:true})`: casilla numérica. Decimales como pide la hoja (tiempos 3, lo demás 2). `signed` avisa "revisa el signo".
- `C(clave, etiqueta, opciones, índiceCorrecto)`: opción múltiple.
- Valida que los datos al azar den un problema posible (raíces reales, τ > 0…). Si no, repite el sorteo con un `do…while` y un límite de intentos.
- `p.ctx` elige la historia. El texto **cambia de verdad** con la historia (dron, gato, clavadista…), y la escena también (`deco`).
- Bloque 1–4 decide en qué tarjeta de Practicar aparece.

## `PRACTICA` y `practica-esperada.json`

```js
const PRACTICA=[{n:1,t:'Lanzamiento desde una cancha',id:'cima',p:{v0:22,th:35,ctx:0}}, …];
```

```json
[{"n":1,"valores":{"tc":"1.286","H":"8.12","vc":"18.02"}},
 {"n":2,"valores":{"x":"24.51","y":"9.51","vy":"-2.84","dir":"Desciende"}}]
```

Las claves son las de `fields`; los valores van como en la hoja de respuestas (número con sus decimales, o el texto de la opción). `verificar.js` compara `respuesta.toFixed(decimales)` con ese texto.

## Teoría (`MODELS`)

```js
{id:'m3',b:3,kick:'Modelo 3 · Eje vertical',title:'Caída libre / MRUV',
 f:['y = y<sub>0</sub> + …'],                 // fórmulas (cajas)
 what:'qué describe, en palabras',
 when:['úsalo cuando…'], how:['paso 1','paso 2'],
 extra:'HTML opcional (tabla, widget)',
 ex:{t:'título (ejemplo N de la guía)',q:'enunciado',steps:[['Paso','cálculo con '+B('resultado')]]},
 care:'error común', gens:'id1,id2',          // "Practicar este modelo"
 chk:{q:'pregunta rápida',o:['a','b','c'],a:0,e:'explicación'}}
```

`DECIDE`: lista `{q:'¿Qué te preguntan?', a:'modelo y condición', m:'m3'}`.

## Guardado

- Artifact: `claude.use('db')` guarda `{stats, practica}` en `data/users/<id>/progreso` (privado por usuario). Requiere `capabilities: {db:{}, user:{}}`.
- Vercel: `localStorage` con `KEY`.
- Aula de Ciencias: el marco aislado no permite guardar; todo funciona salvo recordar "Mis errores", notas y ✓.
