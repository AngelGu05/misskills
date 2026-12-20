# Preguntas de desarrollo (siempre van en la app)

El usuario las pidió para estudiar las pruebas escritas: preguntas que se responden con una explicación, no con un número ("¿Puede un objeto tener velocidad cero y aceleración distinta de cero?"). **Toda app de esta skill las lleva**, aunque el usuario no las mencione: ~10–12 preguntas sacadas de las preguntas de concepto de la guía, de las partes "Explica" o "Justifica" de la hoja y de los errores comunes.

## Datos (en `<script id="core">`)

```js
const DESA=[
 {q:'¿Puede un objeto tener aceleración negativa y velocidad positiva? Explica con un ejemplo.',
  pts:['Dices que sí es posible','Explicas que se mueve en sentido positivo',
       'Explicas que su rapidez disminuye porque v y a tienen signos opuestos','Das un ejemplo (un auto que frena)'],
  r:'Sí. Si la velocidad es positiva, el objeto se mueve en el sentido positivo; si la aceleración es negativa, apunta al revés del movimiento, así que la rapidez disminuye. Ejemplo: un auto que va hacia adelante y frena ante un semáforo.'},
 // …
];
```

- `q`: la pregunta, con verbo (Explica, Justifica, ¿Por qué…?).
- `pts`: 3–5 ideas clave que debe tener una buena respuesta, escritas como "Dices que…", "Explicas que…".
- `r`: la respuesta modelo, completa, en palabras sencillas (como la escribiría un buen estudiante en la prueba).

## Interfaz (Practicar)

1. Tarjeta en el menú de Practicar, después de "Mis errores":

```html
<button class="blockcard b4" data-block="d"><span class="roman">Desarrollo</span><h3>Preguntas para responder por escrito</h3><span class="small muted">${DESA.length} preguntas: escribes tu explicación, la comparas con una respuesta modelo y revisas qué ideas incluiste.</span></button>
```

2. En `nextPracticeItem`, antes de `if(block==='c')return`:
   `if(block==='d')return{kind:'desa',i:Math.floor(Math.random()*DESA.length)};`
3. En el despacho del renderizado: `else if(it.kind==='desa')renderDesa(body,it);`
4. `renderDesa` (antes de `/* --- concepto --- */`). Cambia el prefijo `mruv-desa-` por el del tema:

```js
function renderDesa(body,it){
  const q=DESA[it.i];const key='mruv-desa-'+it.i;let saved='';try{saved=localStorage.getItem(key)||''}catch(e){}
  loadNote('notas:general');
  body.className='wrap pbody b4';body.innerHTML=`<div class="qtag"><span class="chip">Desarrollo</span><span class="chip alt">Pregunta ${it.i+1} de ${DESA.length}</span></div>
   <h2 style="font-size:21px">${q.q}</h2>
   <p class="small muted" style="margin-top:8px">Escribe tu respuesta con tus palabras, como la pondrías en la prueba. Después compárala con la respuesta modelo.</p>
   <textarea class="desa" id="dTxt" rows="7" spellcheck="true" aria-label="Tu respuesta" placeholder="Mi respuesta…">${esc(saved)}</textarea>
   <div class="pfoot" id="dAct"><button class="btn" type="button" id="dShow">Ver respuesta modelo</button></div><div id="dOut"></div>`;
  const t=$('#dTxt');t.addEventListener('input',()=>{try{localStorage.setItem(key,t.value)}catch(e){}});
  $('#dShow').onclick=()=>{
    if(t.value.trim().length<20&&!$('#dShow').dataset.warned){$('#dShow').dataset.warned=1;$('#dOut').innerHTML='<div class="feedback no">Intenta escribir tu respuesta primero (aunque sea corta). Si de verdad no sabes, vuelve a tocar el botón.</div>';return}
    $('#dAct').remove();
    $('#dOut').innerHTML=`<div class="card desamod"><div class="eyebrow">Respuesta modelo</div><p style="margin-top:6px">${q.r}</p></div>
     <h3 class="dgh">Revisa tu respuesta: marca las ideas que sí incluiste</h3>
     <ul class="desachk">${q.pts.map((p,k)=>`<li><label><input type="checkbox" data-k="${k}"> <span>${p}</span></label></li>`).join('')}</ul>
     <div class="pfoot" id="dAct2"><button class="btn" type="button" id="dDone">Listo</button></div><div id="dFb"></div>`;
    $('#dDone').onclick=()=>{const c=[...body.querySelectorAll('.desachk input')];const k=c.filter(x=>x.checked).length,need=Math.ceil(q.pts.length*0.75);const ok=k>=need;
      c.forEach(x=>x.disabled=true);$('#dAct2').remove();
      $('#dFb').innerHTML=`<div class="feedback ${ok?'ok':'no'}">${ok?`¡Bien! Incluiste ${k} de ${q.pts.length} ideas clave.`:`Incluiste ${k} de ${q.pts.length} ideas clave. Agrega a tu respuesta las que faltan y vuelve a leerla completa.`}</div>`;
      if(ok)celebrate($('#dFb'));finishItem({ok});footer(body)}};
}
```

5. CSS:

```css
textarea.desa{width:100%;margin-top:12px;min-height:150px;resize:vertical;font:inherit;font-size:16px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px}
textarea.desa:focus{outline:2px solid var(--accent);outline-offset:1px}
.desamod{margin-top:14px;border-color:var(--accent)}
ul.desachk{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:8px}
ul.desachk label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);cursor:pointer}
ul.desachk input{width:18px;height:18px;margin-top:2px;accent-color:var(--accent);flex:none}
```

Lo que escribe el estudiante se guarda en `localStorage`, así que no lo pierde si cambia de pestaña. Revisa estas preguntas también con `revisar_texto.js`: tampoco pueden aludir a los documentos.
