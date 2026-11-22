# Instrucciones para Claude

- La fuente única de la app es `app.html`. No crees un `index.html` a mano: lo genera `scripts/build.sh`.
- `app.html` no lleva `<!doctype>`, `<html>`, `<head>` ni `<body>`: el Artifact de claude.ai y `build.sh` añaden ese esqueleto.
- Después de cada cambio:
  1. Publica `app.html` en el Artifact existente: <URL DEL ARTIFACT> (pasa esa URL como `url`).
  2. Haz commit y push a `main`: Vercel despliega automáticamente.
  3. Si el usuario usa el Aula de Ciencias, genera el archivo para subir y envíaselo (no se actualiza solo).
- Si cambias la física o los generadores, verifica que los problemas de `PRACTICA` sigan dando los resultados de la hoja (`node verificar.js app.html practica-esperada.json`, de la skill fisica-problemas).
