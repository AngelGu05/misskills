#!/usr/bin/env node
// Comprueba la física de la app antes de publicarla.
// Uso: node verificar.js app.html [practica-esperada.json]
//  1. Revisa la sintaxis de los dos <script>.
//  2. Si das el JSON, compara cada problema de PRACTICA con la hoja de respuestas del profesor.
//  3. Genera 500 problemas al azar de cada tipo y busca NaN, undefined, Infinity o null en
//     las respuestas, el enunciado, las pistas y la solución.
// Termina con código 0 solo si todo está bien.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [, , appPath, expPath] = process.argv;
if (!appPath) { console.error('Uso: node verificar.js app.html [practica-esperada.json]'); process.exit(2); }
const html = fs.readFileSync(path.resolve(appPath), 'utf8');
let fallas = 0;

// 1. Sintaxis
const scripts = [...html.matchAll(/<script(?:\s+id="core")?>([\s\S]*?)<\/script>/g)];
scripts.forEach((m, i) => { try { new vm.Script(m[1]); } catch (e) { fallas++; console.log(`✗ Sintaxis del script ${i + 1}: ${e.message}`); } });
const core = (html.match(/<script id="core">([\s\S]*?)<\/script>/) || [])[1];
if (!core) { console.log('✗ No encontré <script id="core">.'); process.exit(1); }
console.log(`✓ Sintaxis: ${scripts.length} scripts`);

// Carga el núcleo en un contexto aislado (no usa document ni window)
const ctx = vm.createContext({ Math, console });
vm.runInContext(core + '\n;this.__x={GENS,GEN,PRACTICA,mulberry32,setR:r=>{rnd=r}};', ctx);
const { GENS, GEN, PRACTICA, mulberry32, setR } = ctx.__x;

// 2. Hoja del profesor
if (expPath) {
  const esperada = JSON.parse(fs.readFileSync(path.resolve(expPath), 'utf8'));
  let ok = 0;
  for (const e of esperada) {
    const p = PRACTICA.find(x => x.n === e.n);
    if (!p) { fallas++; console.log(`✗ Problema ${e.n}: no está en PRACTICA`); continue; }
    const pr = GEN(p.id).make(JSON.parse(JSON.stringify(p.p)));
    const dif = [];
    for (const [k, v] of Object.entries(e.valores)) {
      const fd = pr.fields.find(x => x.k === k);
      if (!fd) { dif.push(`${k}: no existe esa casilla`); continue; }
      const got = fd.type === 'choice' ? fd.options[fd.ans] : fd.ans.toFixed(fd.dec);
      const want = fd.type === 'choice' ? String(v) : String(v).replace(/−/g, '-');
      if (fd.type === 'choice' ? got !== want : Number(got) !== Number(want)) dif.push(`${k}: app ${got} · hoja ${want}`);
    }
    if (dif.length) { fallas++; console.log(`✗ Problema ${e.n} (${p.t}): ${dif.join('; ')}`); } else ok++;
  }
  console.log(`${ok === esperada.length ? '✓' : '✗'} Hoja del profesor: ${ok}/${esperada.length} problemas coinciden`);
}

// 3. Problemas al azar
let malos = 0;
for (const g of GENS) {
  for (let i = 0; i < 500; i++) {
    setR(mulberry32(i * 13 + 7));
    let pr;
    try { pr = g.make(); } catch (e) { malos++; console.log(`✗ ${g.id} (semilla ${i}): ${e.message}`); break; }
    const numMal = pr.fields.find(f => f.type === 'num' && !isFinite(f.ans));
    const txt = JSON.stringify([pr.text, pr.ask, pr.hints, pr.steps]);
    const m = txt.match(/.{0,40}(NaN|undefined|Infinity|null).{0,20}/);
    if (numMal || m) { malos++; console.log(`✗ ${g.id} (semilla ${i}): ${numMal ? 'respuesta ' + numMal.k + ' no es un número' : m[0]}`); break; }
  }
}
setR(Math.random);
console.log(`${malos ? '✗' : '✓'} Problemas al azar: ${GENS.length} tipos × 500, ${malos} con problemas`);
process.exit(fallas + malos ? 1 : 0);
