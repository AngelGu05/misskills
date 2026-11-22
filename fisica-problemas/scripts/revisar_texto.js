#!/usr/bin/env node
// Busca nombres de profesores, del colegio o referencias personales en la app antes de publicarla.
// Uso: node revisar_texto.js app.html ["Apellido" "Otro nombre"...]
// Agrega como argumentos el apellido del profesor y el nombre del colegio que aparecen en la guía.
// Debe imprimir "0 coincidencias".
const fs = require('fs');
const [, , appPath, ...extra] = process.argv;
if (!appPath) { console.error('Uso: node revisar_texto.js app.html ["Apellido"...]'); process.exit(2); }
// Quita los comentarios del código (/* … */), que no se ven en la app, y las etiquetas HTML.
const txt = fs.readFileSync(appPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<[^>]+>/g, ' ');
const fijos = ['\\bProf\\.', '\\bprofesora?\\b', '\\bdocente\\b', '\\bLic\\.', '\\bcolegio\\b', '\\btus apuntes\\b', '\\bseg[uú]n el PPT\\b', '\\bexamen anterior\\b', '\\ba[nñ]o pasado\\b'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const re = new RegExp('.{0,40}(' + fijos.concat(extra.map(esc)).join('|') + ').{0,40}', 'gi');
const m = [...new Set(txt.match(re) || [])];
m.forEach(x => console.log('· ' + x.replace(/\s+/g, ' ').trim()));
console.log(m.length + ' coincidencias');
process.exit(m.length ? 1 : 0);
