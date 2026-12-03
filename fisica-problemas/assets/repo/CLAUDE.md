# Instrucciones para Claude

- La fuente única de la app es `app.html`. No crees un `index.html` a mano: lo genera `scripts/build.sh`.
- `app.html` no lleva `<!doctype>`, `<html>`, `<head>` ni `<body>`: `build.sh` (y el Artifact de claude.ai, si se usa) añaden ese esqueleto.
- Después de cada cambio:
  1. Haz commit y push a `main`: Vercel despliega automáticamente.
  2. Genera el archivo para el Aula de Ciencias (`archivo_aula.sh` de la skill fisica-problemas) y envíaselo al usuario: el Aula no se actualiza sola.
  3. Si hay un Artifact de claude.ai (<URL DEL ARTIFACT o "no se usa">), publícalo con ese `url`.
- Si cambias la física o los generadores: `node verificar.js app.html scripts/practica-esperada.json` (skill fisica-problemas) debe coincidir con la hoja.
- Si cambias Resolución, Diagramas o los problemas fijos: `node probar_secciones.js app.html` (skill fisica-problemas).
- La pestaña Resolución (`RESOL`) está escrita a mano: si cambias datos de la hoja, revísala.
- En la app no van nombres de profesores ni del colegio, ni frases como "según la guía", "la clave", "la hoja" o "problemas de clase".
