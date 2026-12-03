# Publicar

Hay tres lugares. Explica al usuario en qué se diferencian y **pregúntale dónde la quiere** antes de construir (en MCU eligió solo GitHub + Vercel y el Aula, sin claude.ai).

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

Lo que pasó con el repo de MCU, para no repetirlo:

- Pásale el enlace para crear el repo **al empezar a construir**, no al final, así lo crea mientras trabajas.
- `add_repo` responde "not found or no access" tanto si el repo no existe como si la app de Claude no tiene permiso. Revisa `list_repos`: si no aparece y el usuario tiene "All repositories" marcado en la app de Claude, **el repo todavía no existe** (no pulsó "Create repository").
- Mientras tanto, deja el proyecto listo en una carpeta propia (no dentro de otro repo del usuario), con `git init -b main` y el primer commit hecho; cuando exista el repo, solo falta `git remote add origin` y `push`.
- No guardes archivos de entrega (como el `*-aula.html`) dentro de otro repo del usuario: quedan sin seguimiento y el hook pide subirlos.

- Este entorno **no puede crear repositorios** (la API de crear repo está bloqueada) ni crear uno público sin confirmación. Pide al usuario que lo cree **vacío y privado** con este enlace: `https://github.com/new?name=<repo>&visibility=private` (sin README, sin .gitignore, sin licencia).
- Si `add_repo` dice que no tiene acceso, el usuario debe darle acceso a la app de Claude en `https://github.com/settings/installations` → Claude → Configure → agregar el repo.
- Copia `assets/repo/` al repo (`scripts/build.sh`, `vercel.json`, `.gitignore`), pon `app.html`, y escribe:
  - `README.md`: qué tiene la app, estructura (app.html, build.sh, vercel.json) y "Visitas" (dónde ver Analytics).
  - `CLAUDE.md`: la fuente única es `app.html`; después de cada cambio, publicar el Artifact (con su URL) y hacer commit y push a `main`; verificar la hoja del profesor si cambia la física.
- Autor de los commits: el usuario (`git -c user.name=… -c user.email=…`), con las líneas de atribución que pida el sistema.

## 3. Vercel

Tú no puedes importar el proyecto en Vercel (es la cuenta del usuario) ni abrir `*.vercel.app`. Si pregunta "¿lo subiste a Vercel?", dile que está en GitHub y dale los pasos de importación; una vez importado, cada push a `main` se publica solo.

- Este entorno no abre `*.vercel.app` ni el panel de Vercel. Da los pasos: vercel.com/new → iniciar sesión con GitHub → Import del repo → **Deploy** sin cambiar nada (la configuración está en `vercel.json`).
- **Contador de visitas**: `build.sh` ya incluye Vercel Web Analytics. El usuario lo activa en el proyecto → pestaña **Analytics** → **Enable**. Después haz un commit vacío ("Republicar para activar Web Analytics") para que empiece a contar.
- Comprueba cada despliegue: `gh api repos/<owner>/<repo>/commits/main/status --jq '.statuses[]|{context,state,description}'` debe decir `Vercel … success`.

## 4. Aula de Ciencias

**Después de cada cambio** (por pequeño que sea), genera el archivo nuevo, envíaselo con la herramienta de enviar archivos y recuérdale volver a subirlo. El usuario lo usa en cada iteración.

- Es la plataforma del usuario (repo `AngelGu05/aula-ciencias`, Next.js + Supabase). Las lecciones se suben como archivo HTML y se guardan como copia, se muestran en un marco aislado con marca de agua y solo para alumnos con cuenta.
- Genera el archivo: `bash scripts/archivo_aula.sh app.html <tema>-aula.html` (documento completo, sin el contador de Vercel; debe pesar menos de 3.8 MB) y envíaselo con la herramienta de enviar archivos.
- Pasos para el usuario: Panel → Lecciones → abrir la lección y **Elegir archivo…** (o **+ Nueva publicación**, tipo **Lección (HTML)**) → guardar.
- Después de cada cambio, mándale el archivo nuevo y recuérdale que lo vuelva a subir.
