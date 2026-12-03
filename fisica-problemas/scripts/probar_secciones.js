#!/usr/bin/env node
// Prueba en el navegador las secciones interactivas de la app.
// Uso: node probar_secciones.js app.html
//  1. Abre todas las pestañas a 390 px: sin errores y sin scroll horizontal.
//  2. PRACTICA y EXTRA: abre cada problema fijo, escribe las respuestas correctas y comprueba que la app las acepta.
//  3. RESOL (pestaña Resolución): abre cada problema y cada forma; busca undefined, NaN o ${ sin reemplazar.
//  4. DIAG (pestaña Diagramas): cada ejercicio en los 3 formatos, respondido bien y mal; la corrección debe acertar.
// Las secciones que la app no tenga se saltan. Termina con código 0 solo si todo está bien.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { chromium } = require('playwright');

(async () => {
  const appPath = process.argv[2];
  if (!appPath) { console.error('Uso: node probar_secciones.js app.html'); process.exit(2); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'probar-'));
  const page = path.join(dir, 'app.html');
  fs.writeFileSync(page, '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + fs.readFileSync(appPath, 'utf8') + '</body></html>');
  const url = 'file://' + page;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let fallas = 0;
  const mal = m => { fallas++; console.log('✗ ' + m); };

  // 1. Pestañas
  await p.goto(url); await p.waitForTimeout(600);
  const tabs = await p.evaluate(() => typeof TABS !== 'undefined' ? TABS : []);
  let ancho = 0;
  for (const t of tabs) { await p.goto(url + '#' + t); await p.waitForTimeout(400); ancho = Math.max(ancho, await p.evaluate(() => document.documentElement.scrollWidth)); }
  if (ancho > 390) mal(`Scroll horizontal en el celular (${ancho} px)`); else console.log(`✓ Pestañas: ${tabs.join(', ')} (sin scroll horizontal)`);

  // 2. Problemas fijos
  await p.goto(url + '#practicar'); await p.waitForTimeout(400);
  const lotes = await p.evaluate(() => [typeof PRACTICA !== 'undefined' ? PRACTICA.length : 0, typeof EXTRA !== 'undefined' ? EXTRA.length : 0]);
  for (const [x, nombre] of [[false, 'PRACTICA'], [true, 'EXTRA']]) {
    const total = lotes[x ? 1 : 0]; if (!total) continue; let ok = 0;
    for (let i = 0; i < total; i++) {
      const r = await p.evaluate(([i, x]) => {
        startSession('practica', x ? { i, x: true } : { i });
        const P = (x ? EXTRA : PRACTICA)[i]; const pr = makeProblem(P.id, P.n, P.p);
        pr.fields.forEach(fd => { const d = document.querySelector(`[data-k="${fd.k}"]`); if (fd.type === 'choice') d.querySelector(`[data-oi="${fd.ans}"]`).click(); else d.querySelector('input').value = fd.ans.toFixed(fd.dec); });
        document.getElementById('pCheck').click(); const okk = !!document.querySelector('.feedback.ok');
        const txt = document.getElementById('player').innerText; closeSession(); return [okk, /undefined|NaN/.test(txt), P.t];
      }, [i, x]);
      if (!r[0]) mal(`${nombre} ${i + 1} (${r[2]}): no acepta sus propias respuestas`); else if (r[1]) mal(`${nombre} ${i + 1}: texto con undefined/NaN`); else ok++;
    }
    if (ok === total) console.log(`✓ ${nombre}: ${ok}/${total} problemas aceptan sus respuestas`);
  }

  // 3. Resolución
  const nres = await p.evaluate(() => typeof RESOL !== 'undefined' ? RESOL.length : 0);
  if (nres) {
    await p.goto(url + '#resolucion'); await p.waitForTimeout(400);
    const res = await p.evaluate(() => RESOL.map(R => {
      const d = document.getElementById('r' + R.n); if (!d) return [R.n, 'no está en la página'];
      d.open = true; fillResol(d); let t = d.querySelector('.rbody').innerText; const nf = d.querySelectorAll('[data-mi]').length;
      d.querySelectorAll('[data-mi]').forEach(x => { x.click(); t += d.querySelector('.mpanel').innerText; });
      if (nf < 2) return [R.n, `solo ${nf} forma(s)`];
      const m = t.match(/.{0,40}(undefined|NaN|\$\{).{0,20}/); return m ? [R.n, m[0]] : null;
    }).filter(Boolean));
    res.forEach(([n, m]) => mal(`Resolución ${n}: ${m}`));
    if (!res.length) console.log(`✓ Resolución: ${nres} problemas, todas sus formas se ven bien`);
  }

  // 4. Diagramas
  const ndg = await p.evaluate(() => typeof DIAG !== 'undefined' ? DIAG.length : 0);
  if (ndg) {
    await p.goto(url + '#diagramas'); await p.waitForTimeout(400);
    const res = await p.evaluate(() => {
      const out = [];
      DIAG.forEach((e, i) => e.s.forEach((s, k) => s.d.forEach(d => { if (d >= k) out.push(`ejercicio ${i + 1}: el paso ${k + 1} depende de uno posterior (ordena "s" en un orden válido)`); })));
      for (let i = 0; i < DIAG.length; i++) for (const kind of ['ord', 'hue', 'ele']) for (const good of [true, false]) {
        DGS.cur = { e: DIAG[i], kind }; drawDiag(); const box = document.getElementById('dgBox');
        if (kind === 'ord') { const ks = DIAG[i].s.map((_, k) => 's' + k); if (!good) { ks.reverse(); ks.push('x0'); } ks.forEach(k => box.querySelector(`[data-k="${k}"]`).click()); box.querySelector('#dgChk').click(); }
        if (kind === 'hue') { box.querySelectorAll('.hsel').forEach(sl => { sl.value = good ? 's' + sl.dataset.h : 'x0'; }); box.querySelector('#dgChk').click(); }
        if (kind === 'ele') {
          const btns = [...box.querySelectorAll('[data-o]')]; const corr = DIAG[i].s.map(s => s.t.replace(/_(\w+)/g, '$1')).join('|');
          const target = btns.find(x => [...x.querySelectorAll('li div')].map(d => d.innerText).join('|') === corr);
          if (!target) { out.push(`ejercicio ${i + 1}: no aparece el diagrama correcto entre las opciones`); continue; }
          (good ? target : btns.find(x => x !== target)).click();
        }
        const fb = box.querySelector('.feedback'); const ok = !!fb && fb.classList.contains('ok');
        if (ok !== good) out.push(`ejercicio ${i + 1} (${kind}, ${good ? 'bien' : 'mal'}): la corrección dice "${fb && fb.innerText}"`);
      }
      return out;
    });
    res.forEach(m => mal('Diagramas, ' + m));
    if (!res.length) console.log(`✓ Diagramas: ${ndg} ejercicios × 3 formatos se corrigen bien`);
  }

  await b.close();
  const e2 = [...new Set(errs)].filter(e => !/_vercel/.test(e));
  if (e2.length) mal('Errores en la página: ' + e2.join(' | ')); else console.log('✓ Sin errores en la página');
  process.exit(fallas ? 1 : 0);
})();
