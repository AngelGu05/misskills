#!/usr/bin/env node
// Capturas para revisar la app a ojo.
// Uso: node capturas.js app.html carpeta-salida
//  - escenas-{previa,mitad,final}-{claro,oscuro}.png: todos los generadores con todas sus historias.
//  - celular-*.png: un problema de la hoja con pistas y solución, Teoría y Resumen a 390 px.
// Avisa si hay errores en la página o scroll horizontal.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const [, , appPath, outDir] = process.argv;
  if (!appPath || !outDir) { console.error('Uso: node capturas.js app.html carpeta-salida'); process.exit(2); }
  fs.mkdirSync(outDir, { recursive: true });
  const page = path.join(outDir, '_pagina.html');
  fs.writeFileSync(page, '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>' + fs.readFileSync(appPath, 'utf8') + '</body></html>');
  const url = 'file://' + path.resolve(page);
  const b = await chromium.launch();
  const errs = [];

  // Escenas
  for (const scheme of ['light', 'dark']) {
    for (const [nombre, prog] of [['previa', null], ['mitad', 0.45], ['final', 1]]) {
      const p = await b.newPage({ viewport: { width: 1200, height: 900 }, colorScheme: scheme });
      p.on('pageerror', e => errs.push(e.message));
      await p.goto(url + '#practicar'); await p.waitForTimeout(500);
      const n = await p.evaluate((prog) => {
        [...document.body.children].forEach(e => { if (e.tagName !== 'STYLE' && e.tagName !== 'SCRIPT') e.style.display = 'none'; });
        const G = document.createElement('div');
        G.style.cssText = 'display:grid;grid-template-columns:repeat(3,380px);gap:8px;padding:8px;position:relative;z-index:5;background:var(--bg)';
        document.body.appendChild(G);
        let k = 0;
        for (const g of GENS) {
          // Prueba hasta 6 historias por generador; se queda con las que existen.
          const vistas = new Set();
          for (let ctx = 0; ctx < 6; ctx++) {
            rnd = mulberry32(1000 + k * 7 + ctx); let pr;
            try { pr = g.make({ ctx }); } catch (e) { break; }
            if (!pr || typeof pr.text !== 'string' || !pr.scene) break;
            const firma = JSON.stringify([pr.scene.lanz, pr.scene.bola, pr.scene.suelo, pr.text.slice(0, 25)]);
            if (vistas.has(firma)) continue; vistas.add(firma);
            const w = document.createElement('div');
            w.innerHTML = `<div style="font:12px monospace">${g.id} · ${ctx}</div>`;
            const cv = document.createElement('canvas'); cv.className = 'scene';
            cv.style.cssText = 'width:380px;height:230px;display:block;background:var(--surface-2)';
            w.appendChild(cv); G.appendChild(w); drawScene(cv, pr.scene, prog);
          }
          k++;
        }
        rnd = Math.random; return G.children.length;
      }, prog);
      await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(outDir, `escenas-${nombre}-${scheme === 'light' ? 'claro' : 'oscuro'}.png`), fullPage: true });
      console.log(`escenas-${nombre}-${scheme}: ${n} dibujos`);
      await p.close();
    }
  }

  // Recorrido en el celular
  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  m.on('pageerror', e => errs.push(e.message));
  await m.goto(url + '#practicar'); await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(outDir, 'celular-1-practicar.png') });
  await m.click('[data-prac="0"]'); await m.waitForTimeout(300);
  for (let i = 0; i < 3; i++) await m.click('#pHint');
  await m.waitForTimeout(3600);
  await m.evaluate(() => document.querySelector('.solution').scrollIntoView());
  await m.screenshot({ path: path.join(outDir, 'celular-2-solucion.png') });
  await m.click('#pNext'); await m.waitForTimeout(300);
  let ancho = 0;
  for (const v of ['teoria', 'aprender']) {
    await m.goto(url + '#' + v); await m.waitForTimeout(400);
    ancho = Math.max(ancho, await m.evaluate(() => document.documentElement.scrollWidth));
    await m.screenshot({ path: path.join(outDir, `celular-3-${v}.png`) });
  }
  await b.close();
  console.log(ancho > 390 ? `✗ Scroll horizontal en el celular (${ancho} px)` : '✓ Sin scroll horizontal en el celular');
  const e2 = errs.filter(e => !/_vercel/.test(e));
  console.log(e2.length ? '✗ Errores: ' + [...new Set(e2)].join(' | ') : '✓ Sin errores en la página');
  process.exit(e2.length || ancho > 390 ? 1 : 0);
})();
