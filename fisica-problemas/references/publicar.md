# Publicar

Hay tres lugares. Explica al usuario en qué se diferencian.

| Dónde | Quién entra | Se actualiza | Guarda "Mis errores" |
|---|---|---|---|
| claude.ai (Artifact) | Solo el usuario, salvo que lo comparta | Al publicar con el mismo `url` | En su cuenta |
| Vercel (`<repo>.vercel.app`) | Cualquiera con el enlace | Solo, con cada push a `main` | En el navegador de cada dispositivo |
| Aula de Ciencias (`aula-ciencias.vercel.app`) | Alumnos con cuenta | **No**: hay que volver a subir el archivo | No |

## 1. claude.ai

- Publica `app.html` con `icon` en la primera vez y `capabilities: {db: {}, user: {}}`.
- Guarda el `url` del Artifact en el `CLAUDE.md` del repo para las siguientes sesiones.
- Si haces una variante para comparar (por ejemplo `estilo_constelacion.py`), publícala como Artifact aparte y no toques el principal hasta que el usuario elija.

## 2. GitHub

- Este entorno **no puede crear repositorios** (la API de crear repo está bloqueada) ni crear uno público sin confirmación. Pide al usuario que lo cree **vacío y privado** con este enlace: `https://github.com/new?name=<repo>&visibility=private` (sin README, sin .gitignore, sin licencia).
- Si `add_repo` dice que no tiene acceso, el usuario debe darle acceso a la app de Claude en `https://github.com/settings/installations` → Claude → Configure → agregar el repo.
- Copia `assets/repo/` al repo (`scripts/build.sh`, `vercel.json`, `.gitignore`), pon `app.html`, y escribe:
  - `README.md`: qué tiene la app, estructura (app.html, build.sh, vercel.json) y "Visitas" (dónde ver Analytics).
  - `CLAUDE.md`: la fuente única es `app.html`; después de cada cambio, publicar el Artifact (con su URL) y hacer commit y push a `main`; verificar la hoja del profesor si cambia la física.
- Autor de los commits: el usuario (`git -c user.name=… -c user.email=…`), con las líneas de atribución que pida el sistema.

## 3. Vercel

- Este entorno no abre `*.vercel.app` ni el panel de Vercel. Da los pasos: vercel.com/new → iniciar sesión con GitHub → Import del repo → **Deploy** sin cambiar nada (la configuración está en `vercel.json`).
- **Contador de visitas**: `build.sh` ya incluye Vercel Web Analytics. El usuario lo activa en el proyecto → pestaña **Analytics** → **Enable**. Después haz un commit vacío ("Republicar para activar Web Analytics") para que empiece a contar.
- Comprueba cada despliegue: `gh api repos/<owner>/<repo>/commits/main/status --jq '.statuses[]|{context,state,description}'` debe decir `Vercel … success`.

## 4. Aula de Ciencias

- Es la plataforma del usuario (repo `AngelGu05/aula-ciencias`, Next.js + Supabase). Las lecciones se suben como archivo HTML y se guardan como copia, se muestran en un marco aislado con marca de agua y solo para alumnos con cuenta.
- Genera el archivo: `bash scripts/archivo_aula.sh app.html <tema>-aula.html` (documento completo, sin el contador de Vercel; debe pesar menos de 3.8 MB) y envíaselo con la herramienta de enviar archivos.
- Pasos para el usuario: Panel → Lecciones → abrir la lección y **Elegir archivo…** (o **+ Nueva publicación**, tipo **Lección (HTML)**) → guardar.
- Después de cada cambio, mándale el archivo nuevo y recuérdale que lo vuelva a subir.
